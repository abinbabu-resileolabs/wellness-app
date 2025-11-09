import { useEffect, useState } from "react";

const defaultBreakpoints = {
  mobile: 0,
  tablet: 768,
  desktop: 1024,
};

export const useScreenSize = (breakpoints = defaultBreakpoints) => {
  const [width, setWidth] = useState(() =>
    typeof window === "undefined" ? 1024 : window.innerWidth
  );

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const isMobile = width < breakpoints.tablet;
  const isTablet = width >= breakpoints.tablet && width < breakpoints.desktop;
  const isDesktop = width >= breakpoints.desktop;

  return {
    width,
    isMobile,
    isTablet,
    isDesktop,
  };
};

export default useScreenSize;

