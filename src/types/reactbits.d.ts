declare module "@/components/reactbits/FlexCarousel" {
  import type { CSSProperties, ComponentType } from "react";
  export interface FlexCarouselItem {
    src: string;
    alt?: string;
    title?: string;
    subtitle?: string;
  }
  export interface FlexCarouselProps {
    items?: FlexCarouselItem[];
    preset?: "liquid" | "ribbon" | "vortex" | "arch";
    intro?: "rise" | "bloom" | "spin" | "deal" | "none";
    fit?: "natural" | "portrait" | "square" | "landscape";
    cardHeight?: number;
    gap?: number;
    radius?: number;
    squeeze?: number;
    focusOnClick?: boolean;
    autoplay?: boolean;
    interval?: number;
    captions?: boolean;
    captureWheel?: boolean;
    onChange?: (index: number, item?: FlexCarouselItem) => void;
    onSelect?: (index: number, item?: FlexCarouselItem) => void;
    className?: string;
    style?: CSSProperties;
  }
  const FlexCarousel: ComponentType<FlexCarouselProps>;
  export default FlexCarousel;
}

declare module "@/components/reactbits/FlowingMenu" {
  import type { CSSProperties, ComponentType, MouseEvent } from "react";
  export interface FlowingMenuItem {
    text: string;
    link?: string;
    image?: string;
    marquee?: string;
    meta?: string;
  }
  export interface FlowingMenuProps {
    items?: FlowingMenuItem[];
    speed?: number;
    direction?: "left" | "right" | "alternate";
    followCursor?: number;
    duration?: number;
    stretch?: number;
    magnet?: number;
    bandInset?: number;
    bandRadius?: number;
    carryContent?: boolean;
    textColor?: string;
    bgColor?: string;
    marqueeBgColor?: string;
    marqueeTextColor?: string;
    borderColor?: string;
    dividers?: boolean;
    dimInactive?: boolean;
    align?: "center" | "left";
    showIndex?: boolean;
    showArrow?: boolean;
    imageShape?: "pill" | "rounded" | "circle";
    intro?: boolean;
    activeIndex?: number;
    onItemClick?: (item: FlowingMenuItem, index: number, e: MouseEvent) => void;
    ariaLabel?: string;
    className?: string;
    style?: CSSProperties;
  }
  const FlowingMenu: ComponentType<FlowingMenuProps>;
  export default FlowingMenu;
}

declare module "@/components/reactbits/ReflectiveCard" {
  import type { CSSProperties, ComponentType, ReactNode } from "react";
  export interface ReflectiveCardProps {
    name?: string;
    role?: string;
    badge?: string;
    status?: string;
    statusColor?: string;
    idLabel?: string;
    idValue?: string;
    photo?: string | null;
    onPhotoClick?: () => void;
    children?: ReactNode;
    theme?: "dark" | "light";
    tint?: string;
    metalness?: number;
    roughness?: number;
    blurStrength?: number;
    grayscale?: number;
    warp?: number;
    warpScale?: number;
    shine?: number;
    bevel?: number;
    glare?: number;
    enableTilt?: boolean;
    tiltStrength?: number;
    intro?: boolean;
    width?: number | string;
    height?: number | string;
    radius?: number;
    className?: string;
    style?: CSSProperties;
  }
  const ReflectiveCard: ComponentType<ReflectiveCardProps>;
  export default ReflectiveCard;
}

declare module "@/components/reactbits/Grainient" {
  import type { CSSProperties, ComponentType } from "react";
  export interface GrainientProps {
    colors?: string[];
    type?: "linear" | "radial";
    angle?: number;
    bands?: number;
    speed?: number;
    flow?: number;
    scale?: number;
    softness?: number;
    silk?: number;
    grainAmount?: number;
    grainSize?: number;
    grainAnimated?: boolean;
    contrast?: number;
    saturation?: number;
    variation?: number;
    interactive?: boolean;
    stir?: number;
    clickSwirl?: boolean;
    intro?: boolean;
    lightMode?: boolean;
    dpr?: number;
    className?: string;
    style?: CSSProperties;
  }
  const Grainient: ComponentType<GrainientProps>;
  export default Grainient;
}