"use client";

import "./globals.css";
import { useParams, usePathname, useRouter } from "next/navigation";
import {
  PHXLoadingIndicator,
  PHXLoadingProvider,
  PHXMainWrapV3,
} from "phx-react";
import HookAlert from "@/components/alert/hook-alert";

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useParams();

  return (
    <html lang="en">
      <body>
        <PHXLoadingProvider>
          <PHXLoadingIndicator />
          <PHXMainWrapV3 params={params} pathName={pathname} router={router}>
            {children}

            <HookAlert />
          </PHXMainWrapV3>
        </PHXLoadingProvider>
      </body>
    </html>
  );
}
