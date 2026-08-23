import type { Metadata, Viewport } from "next";
import { TabBar } from "@/components/TabBar";
import "./globals.css";

export const metadata: Metadata = {
  title: "N번째 나 — 절대자의 부름",
  description:
    "절대자에게 생시를 고하면, 당신이 빙의한 존재와 사주 특성·예언을 내려준다. 친구를 부르면 궁합 관계도가 쌓인다.",
};

export const viewport: Viewport = {
  themeColor: "#0c0c0c",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Song+Myung&family=Gowun+Batang:wght@400;700&family=Noto+Sans+KR:wght@400;500;600;700;800&display=swap"
        />
      </head>
      <body>
        <div className="screen">
          <div className="content">
            {children}
            <p className="footnote">
              재미로 보는 사주 풀이입니다 · 입력한 정보는 결과와 관계도 표시에만 쓰여요
            </p>
          </div>
          <TabBar />
        </div>
      </body>
    </html>
  );
}
