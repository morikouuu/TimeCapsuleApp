// src/hooks/useCapsuleActions.ts
import { useState } from 'react';
import { deleteDoc, doc } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const useCapsuleActions = () => {
  const [loading, setLoading] = useState(false);

  // カプセルを削除する関数
  const deleteCapsule = async (id: string) => {
    if (!id) return false;
    setLoading(true);
    try {
      await deleteDoc(doc(db, "capsules", id));
      return true; // 成功
    } catch (error) {
      console.error("削除エラー:", error);
      return false; // 失敗
    } finally {
      setLoading(false);
    }
  };

  return { deleteCapsule, loading };
};