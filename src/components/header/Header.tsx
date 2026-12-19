import { LanguageSelector } from "../misc/LanguageSelector"
import { Logo } from "../misc/Logo"
import { HeaderMenu } from "./HeaderMenu"
import { DarkMode } from "../misc/DarkMode"

const Header = () => {
  return (
    <header className="bg-[var(--nav-bg)] sticky top-0 z-50 flex justify-between px-2">
      <div className="flex justify-center items-center">
        <Logo />
      </div>
      <div className="flex items-center gap-4">
        <DarkMode />
        <LanguageSelector />
        <HeaderMenu />
      </div>
    </header>
  )
}

export default Header
