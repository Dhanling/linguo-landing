"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, ChevronRight } from "lucide-react";
import { useId, useState } from "react";
import type { BioLink } from "@/data/linkBio";
import styles from "./links.module.css";

export default function BioCards({ items }: { items: BioLink[] }) {
  const [expanded, setExpanded] = useState<string | null>(null);
  const prefix = useId();

  return (
    <nav className={styles.nav} aria-label="Tautan resmi Linguo">
      <ul className={styles.list}>
        {items.map((item, index) => {
          const isOpen = expanded === item.illustration;
          const detailsId = `${prefix}-${item.illustration}`;
          const external = /^https?:\/\//i.test(item.href);
          const linkLabel = `Buka ${item.label}`;
          const icon = external ? <ArrowUpRight aria-hidden="true" /> : <ChevronRight aria-hidden="true" />;
          const title = (
            <>
              <span className={styles.art} aria-hidden="true">
                <Image src={`/images/links/clay/${item.illustration}.webp`} alt="" width={224} height={192}
                  sizes="(max-width: 440px) 76px, 108px" priority={index < 3} />
              </span>
              <span className={styles.label}>{item.label}</span>
            </>
          );

          return (
            <li key={item.illustration} className={`${styles.card} ${item.highlight ? styles.highlight : ""}`}
              data-expanded={isOpen}>
              {item.note ? (
                <button type="button" className={styles.summary} aria-expanded={isOpen} aria-controls={detailsId}
                  onClick={() => setExpanded((current) => current === item.illustration ? null : item.illustration)}
                  onKeyDown={(event) => { if (event.key === "Escape") setExpanded(null); }}>
                  {title}
                </button>
              ) : (
                <div className={styles.summary}>{title}</div>
              )}
              {external ? (
                <a className={styles.arrow} href={item.href} target="_blank" rel="noopener noreferrer" aria-label={linkLabel}>{icon}</a>
              ) : (
                <Link className={styles.arrow} href={item.href} aria-label={linkLabel}>{icon}</Link>
              )}
              {item.note && <div id={detailsId} className={styles.details}>
                <div className={styles.detailsClip}><p>{item.note}</p></div>
              </div>}
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
