"use client";
import * as React from "react";
import {
  Activity,
  Bell,
  Coins,
  FileBarChart2,
  LayoutDashboard,
  Settings,
  ShieldHalf,
  Star,
  Waves,
} from "lucide-react";

export {
  Activity,
  Bell,
  Coins,
  FileBarChart2,
  LayoutDashboard,
  Settings,
  ShieldHalf,
  Star,
  Waves,
};

interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number;
}

export function Whale({ size = 24, strokeWidth = 1.75, ...props }: IconProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M3 13c0-3.5 3-6 7-6 5 0 8 3 9 5l2-1v4l-2-1c-1 2-4 5-9 5-4 0-7-2.5-7-6Z" />
      <path d="M12 7c0-1 .5-3 3-3" />
      <circle cx="8" cy="11.5" r="0.6" fill="currentColor" />
      <path d="M14 19c-1 1-3 1.5-5 1.5" />
    </svg>
  );
}
