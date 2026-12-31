import type { Metadata } from "next";
import * as React from "react";

import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";

export const metadata: Metadata = {
  title: "Online Purohits & Live Vedic Puja",
  description:
    "Book a Vedic purohit on live video from home for puja, Rudrabhishek, Satyanarayan Katha and special sankalpa.",
};

export default function PurohitsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <SiteHeader />
      {children}
      <SiteFooter />
    </>
  );
}
