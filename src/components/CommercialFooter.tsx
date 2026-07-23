"use client";

import Link from "next/link";
import {
  businessCity,
  businessHours,
  productCategories,
  whatsappDisplayNumber
} from "@/lib/catalog";
import { whatsappDirectUrl } from "@/lib/whatsapp";

type InternalLinkItem = {
  href: string;
  label: string;
  type: "internal";
};

type ExternalLinkItem = {
  href: string;
  label: string;
  type: "external";
};

type ButtonItem = {
  label: string;
  onClick: () => void;
  type: "button";
};

type InstitutionalItem = InternalLinkItem | ExternalLinkItem | ButtonItem;

type Props =
  | {
      institutionalItems: InstitutionalItem[];
      variant: "full";
    }
  | {
      variant: "compact";
      whatsappHref: string;
    };

export default function CommercialFooter(props: Props) {
  if (props.variant === "compact") {
    return (
      <div className="catalog-page-footer">
        <a href={props.whatsappHref} target="_blank" rel="noopener noreferrer">
          WhatsApp: {whatsappDisplayNumber}
        </a>
      </div>
    );
  }

  return (
    <footer className="site-footer">
      <div>
        <h3>Categorias</h3>
        {productCategories.map((category) => (
          <Link href={category.href} key={category.value}>
            {category.label}
          </Link>
        ))}
      </div>
      <div>
        <h3>Institucional</h3>
        {props.institutionalItems.map((item) => {
          if (item.type === "button") {
            return (
              <button type="button" onClick={item.onClick} key={item.label}>
                {item.label}
              </button>
            );
          }

          if (item.type === "external") {
            return (
              <a href={item.href} target="_blank" rel="noopener noreferrer" key={item.label}>
                {item.label}
              </a>
            );
          }

          return (
            <Link href={item.href} key={item.label}>
              {item.label}
            </Link>
          );
        })}
      </div>
      <div>
        <h3>Contatos</h3>
        <a href={whatsappDirectUrl()} target="_blank" rel="noopener noreferrer">
          WhatsApp: {whatsappDisplayNumber}
        </a>
        <span>{businessCity}</span>
        <span>Atendimento: {businessHours}</span>
      </div>
    </footer>
  );
}
