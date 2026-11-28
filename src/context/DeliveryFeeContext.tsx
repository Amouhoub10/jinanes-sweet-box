import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { db } from "@/lib/firebase";
import {
  doc,
  onSnapshot,
  serverTimestamp,
  setDoc,
} from "https://www.gstatic.com/firebasejs/12.16.0/firebase-firestore.js";

const DEFAULT_DELIVERY_FEE = 25;
const feeDoc = doc(db, "settings", "delivery");

type DeliveryFeeContextValue = {
  deliveryFee: number;
  loading: boolean;
  saveDeliveryFee: (fee: number) => Promise<void>;
};

const DeliveryFeeContext = createContext<DeliveryFeeContextValue | null>(null);

export function DeliveryFeeProvider({ children }: { children: ReactNode }) {
  const [deliveryFee, setDeliveryFee] = useState(DEFAULT_DELIVERY_FEE);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    return onSnapshot(
      feeDoc,
      (snapshot) => {
        const fee = snapshot.data()?.fee;
        if (typeof fee === "number" && Number.isFinite(fee) && fee >= 0) {
          setDeliveryFee(fee);
        } else {
          setDeliveryFee(DEFAULT_DELIVERY_FEE);
        }
        setLoading(false);
      },
      (error) => {
        console.error("Could not load delivery fee from Firestore.", error);
        setLoading(false);
      },
    );
  }, []);

  const saveDeliveryFee = useCallback(async (fee: number) => {
    if (!Number.isFinite(fee) || fee < 0) throw new Error("Invalid delivery fee.");
    const previousFee = deliveryFee;
    // Update every mounted consumer immediately while Firestore commits the change.
    setDeliveryFee(fee);
    try {
      await setDoc(feeDoc, { fee, updatedAt: serverTimestamp() }, { merge: true });
    } catch (error) {
      setDeliveryFee(previousFee);
      throw error;
    }
  }, [deliveryFee]);

  const value = useMemo(
    () => ({ deliveryFee, loading, saveDeliveryFee }),
    [deliveryFee, loading, saveDeliveryFee],
  );

  return <DeliveryFeeContext.Provider value={value}>{children}</DeliveryFeeContext.Provider>;
}

export function useDeliveryFee() {
  const context = useContext(DeliveryFeeContext);
  if (!context) throw new Error("useDeliveryFee must be used within DeliveryFeeProvider");
  return context;
}
