"use client"

import DarkProvider from "@/context/DarkContext"
import { WaveShaderBackground } from "@/components/background/WaveShaderBackground"

export default function Wrapper({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <DarkProvider>
      <WaveShaderBackground />
      {children}
    </DarkProvider>
  )
}
