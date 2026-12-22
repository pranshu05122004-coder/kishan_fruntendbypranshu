import { useEffect, useState } from "react";
import { API_BASE } from "../config/api";

interface Product {
  category?: string | null;
}

export default function useAvailableCategories() {
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    let active = true;

    const loadCategories = async () => {
      try {
        const response = await fetch(`${API_BASE}/products`);
        const data = await response.json();

        if (!response.ok || !data.success) {
          throw new Error("Products could not be loaded");
        }

        const products: Product[] = Array.isArray(data.products)
          ? data.products
          : [];

        const available = Array.from(
          new Set(
            products
              .map((product) => product.category?.trim())
              .filter((category): category is string => Boolean(category))
          )
        );

        if (active) setCategories(available);
      } catch (error) {
        console.error("Category loading error:", error);
        if (active) setCategories([]);
      }
    };

    loadCategories();

    return () => {
      active = false;
    };
  }, []);

  return categories;
}
