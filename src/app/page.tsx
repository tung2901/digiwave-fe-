"use client";

import { useEffect } from "react";
import { useRouter } from '@/hooks/custom/useRouter'

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    if (router) {
      router.push("/login");
    }
  });
}
