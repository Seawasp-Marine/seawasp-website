import { existsSync } from 'node:fs';
import { join } from 'node:path';
// Product data lives in src/data/*.json for now. When the Sanity editor is
// connected, these helpers are the only place that needs to change.
import productsData from '../data/products.json';
import brandsData from '../data/brands.json';

export type Product = {
  id: string;
  brand: string;
  name: string;
  category: 'generator' | 'engine' | 'outboard' | 'portable-generator';
  kw?: number;
  kva?: number;
  hp?: number;
  rpm?: number;
  speedType?: 'fixed' | 'variable';
  phase?: string;
  voltage?: string;
  engine?: string;
  cylinders?: number;
  weightKg?: number;
  dimensions?: string;
  noiseDba?: string;
  alternator?: string;
  datasheet?: string;
  sourcePage?: string;
  toConfirm?: boolean;
  family?: string;
  arrangement?: string;
  air?: string;
  displacementL?: number;
  injection?: string;
  ratings?: { duty: string; kw: number; rpm: number }[];
  versions?: string;
  weightText?: string;
  image?: string;
  featured?: boolean;
};

export type Brand = {
  id: string;
  name: string;
  tagline: string;
  category: string;
  order: number;
  intro: string;
  points: string[];
  logo?: string;
  brochure?: string;
  image?: string;
  noiseNote?: string;
  sizeNote?: string;
  fuelLph?: number;
  maxW?: number;
  ratedW?: number;
  features?: string[];
  warranty?: string;
};

export const products = productsData as Product[];
export const brands = (brandsData as Brand[]).sort((a, b) => a.order - b.order);

export const brandById = (id: string) => brands.find((b) => b.id === id)!;
export const productsForBrand = (id: string) => products.filter((p) => p.brand === id);

export const displayName = (p: Product) =>
  p.brand === 'paguro' || p.name.startsWith(brandById(p.brand).name) || p.brand === 'seawasp'
    ? p.name
    : `${brandById(p.brand).name} ${p.name}`;

export const speedLabel = (p: Product) =>
  p.speedType === 'variable' ? '2000–3000 RPM variable' : p.rpm ? `${p.rpm} RPM` : '';

export const categoryLabel: Record<Product['category'], string> = {
  generator: 'Marine generator',
  engine: 'Marine engine',
  outboard: 'Outboard',
  'portable-generator': 'Portable generator',
};

/** Short line shown under a product name. */
export function summary(p: Product): string {
  if (p.category === 'generator') {
    const parts = [`${p.kw} kW continuous`, speedLabel(p)];
    if (p.phase === '3') parts.push('three phase');
    return parts.filter(Boolean).join(' · ');
  }
  if (p.category === 'engine' && p.kw) return `Up to ${p.kw} kW (${p.hp} hp)${p.family ? ' · ' + p.family : ''}`;
  if (p.category === 'outboard' && p.hp) return `${p.hp} hp four-stroke outboard`;
  if (p.category === 'portable-generator' && p.maxW) return `${p.maxW.toLocaleString('en-AU')} W inverter generator`;
  return categoryLabel[p.category];
}

/** A photo path under public/, but only if the file is there (otherwise a placeholder shows). */
export function hasPhoto(path?: string): string | undefined {
  return path && existsSync(join(process.cwd(), 'public', path)) ? path : undefined;
}

/** The model's own photo, else the brand's photo. */
export function photoFor(p: Product): string | undefined {
  return hasPhoto(p.image) ?? hasPhoto(brandById(p.brand).image);
}
