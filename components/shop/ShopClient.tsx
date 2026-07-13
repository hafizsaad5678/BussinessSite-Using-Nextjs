"use client";

import { useMemo, useState, useEffect } from "react";
import { ProductCard, type ProductCardData } from "@/components/site/ProductCard";
import { ShopFilters } from "@/components/shop/ShopFilters";

export function ShopClient({ products, cats, searchParams }: any) {
  const [q, setQ] = useState(searchParams.q ?? "");
  const [cat, setCat] = useState(searchParams.category ?? "");
  const [sort, setSort] = useState(searchParams.sort ?? "new");
  const [maxPrice, setMaxPrice] = useState<number>(250_000);
  const [brand, setBrand] = useState(searchParams.brand ?? "");
  const [capacity, setCapacity] = useState(searchParams.capacity ?? "");

  useEffect(() => {
    setQ(searchParams.q ?? "");
    setCat(searchParams.category ?? "");
    setSort(searchParams.sort ?? "new");
    setBrand(searchParams.brand ?? "");
    setCapacity(searchParams.capacity ?? "");
  }, [searchParams.q, searchParams.category, searchParams.sort, searchParams.brand, searchParams.capacity]);

  const allBrands = useMemo(() => {
    const set = new Set<string>();
    (products as any[]).forEach((p) => {
      if (p.brand) set.add(p.brand);
    });
    return Array.from(set).sort();
  }, [products]);

  const allCapacities = useMemo(() => {
    const set = new Set<number>();
    (products as any[]).forEach((p) => {
      if (p.capacityLiters) set.add(Number(p.capacityLiters));
    });
    return Array.from(set).sort((a, b) => a - b);
  }, [products]);

  const filtered = useMemo(() => {
    let list = products as any[];
    if (q)
      list = list.filter(
        (p) =>
          p.name.toLowerCase().includes(q.toLowerCase()) ||
          (p.brand ?? "").toLowerCase().includes(q.toLowerCase()),
      );
    if (cat) list = list.filter((p) => p.category?.slug === cat);
    if (brand) list = list.filter((p) => p.brand === brand);
    if (capacity) list = list.filter((p) => String(p.capacityLiters) === capacity);
    list = list.filter((p) => Number(p.discountPricePkr ?? p.pricePkr) <= maxPrice);
    if (sort === "price_asc")
      list = [...list].sort(
        (a, b) =>
          Number(a.discountPricePkr ?? a.pricePkr) - Number(b.discountPricePkr ?? b.pricePkr),
      );
    else if (sort === "price_desc")
      list = [...list].sort(
        (a, b) =>
          Number(b.discountPricePkr ?? b.pricePkr) - Number(a.discountPricePkr ?? a.pricePkr),
      );
    return list;
  }, [products, q, cat, sort, maxPrice, brand, capacity]);

  const hasFilters = !!(q || cat || brand || capacity || maxPrice < 250_000);

  function clearAll() {
    setQ("");
    setCat("");
    setBrand("");
    setCapacity("");
    setMaxPrice(250_000);
    setSort("new");
  }

  // fallback images mapper
  const catImg: Record<string, string> = {
    electric: "/product-electric.jpg",
    gas: "/product-gas.jpg",
    instant: "/product-instant.jpg",
    solar: "/product-solar.jpg",
  };

  return (
    <section className="container-page py-12 md:py-16">
      <div className="mb-8">
        <div className="text-xs uppercase tracking-wider text-copper font-semibold mb-2">
          Shop
        </div>
        <h1 className="text-display text-4xl md:text-5xl mb-3">All geysers</h1>
        <div className="flex items-center justify-between gap-4 flex-wrap">
          <p className="text-muted-foreground">
            {filtered.length} product{filtered.length !== 1 && "s"} available. Free delivery on
            orders over Rs 50,000.
          </p>
          {hasFilters && (
            <button onClick={clearAll} className="text-xs text-copper hover:underline">
              Clear all filters
            </button>
          )}
        </div>
      </div>

      <div className="grid lg:grid-cols-[260px_1fr] gap-8">
        <aside className="lg:sticky lg:top-20 lg:self-start">
          <ShopFilters
            q={q}
            onQ={setQ}
            cat={cat}
            onCat={setCat}
            brand={brand}
            onBrand={setBrand}
            capacity={capacity}
            onCapacity={setCapacity}
            maxPrice={maxPrice}
            onMaxPrice={setMaxPrice}
            sort={sort}
            onSort={setSort}
            categories={cats}
            allBrands={allBrands}
            allCapacities={allCapacities}
          />
        </aside>

        <div>
          {filtered.length === 0 ? (
            <div className="surface-card p-12 text-center text-muted-foreground">
              No products match your filters.
            </div>
          ) : (
            <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-5">
              {filtered.map((p) => (
                <ProductCard
                  key={p.id}
                  p={p as ProductCardData}
                  fallbackImg={catImg[p.category?.slug ?? ""]}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
