import React from "react";

export interface IconProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string;
  strokeWidth?: number | string;
}

const createIcon = (name: string, paths: React.ReactNode) => {
  const Icon: React.FC<IconProps> = ({
    size = 16,
    strokeWidth = 1.75,
    className,
    width,
    height,
    ...rest
  }) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width={width ?? size}
      height={height ?? size}
      fill="none"
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden={rest["aria-label"] ? undefined : true}
      className={className}
      {...rest}
    >
      {paths}
    </svg>
  );
  Icon.displayName = name;
  return Icon;
};

export const AlertCircle = createIcon(
  "AlertCircle",
  <>
    <circle cx="12" cy="12" r="9.5" />
    <line x1="12" y1="8" x2="12" y2="12.5" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </>
);

export const AlertTriangle = createIcon(
  "AlertTriangle",
  <>
    <path d="M10.3 3.9 2.4 17.5A2 2 0 0 0 4.1 20.5h15.8a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0Z" />
    <line x1="12" y1="9" x2="12" y2="13.5" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </>
);

export const ArrowDownRight = createIcon(
  "ArrowDownRight",
  <>
    <line x1="7" y1="7" x2="17" y2="17" />
    <polyline points="17 8 17 17 8 17" />
  </>
);

export const ArrowUpRight = createIcon(
  "ArrowUpRight",
  <>
    <line x1="7" y1="17" x2="17" y2="7" />
    <polyline points="8 7 17 7 17 16" />
  </>
);

export const Braces = createIcon(
  "Braces",
  <>
    <path d="M8 3H7a2 2 0 0 0-2 2v4a2 2 0 0 1-2 2 2 2 0 0 1 2 2v4a2 2 0 0 0 2 2h1" />
    <path d="M16 3h1a2 2 0 0 1 2 2v4a2 2 0 0 0 2 2 2 2 0 0 0-2 2v4a2 2 0 0 1-2 2h-1" />
  </>
);

export const Camera = createIcon(
  "Camera",
  <>
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3Z" />
    <circle cx="12" cy="13" r="3.5" />
  </>
);

export const Check = createIcon("Check", <polyline points="20 6 9 17 4 12" />);

export const CheckCircle2 = createIcon(
  "CheckCircle2",
  <>
    <circle cx="12" cy="12" r="9.5" />
    <path d="m8.5 12.2 2.4 2.4 4.8-5" />
  </>
);

export const ChevronDown = createIcon("ChevronDown", <polyline points="6 9 12 15 18 9" />);
export const ChevronLeft = createIcon("ChevronLeft", <polyline points="15 18 9 12 15 6" />);
export const ChevronRight = createIcon("ChevronRight", <polyline points="9 18 15 12 9 6" />);
export const ChevronUp = createIcon("ChevronUp", <polyline points="18 15 12 9 6 15" />);

export const ChevronsLeftRight = createIcon(
  "ChevronsLeftRight",
  <>
    <polyline points="9 7 4 12 9 17" />
    <polyline points="15 7 20 12 15 17" />
  </>
);

export const ChevronsUpDown = createIcon(
  "ChevronsUpDown",
  <>
    <polyline points="7 9 12 4 17 9" />
    <polyline points="7 15 12 20 17 15" />
  </>
);

export const Copy = createIcon(
  "Copy",
  <>
    <rect x="9" y="9" width="12" height="12" rx="2" />
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
  </>
);

export const Download = createIcon(
  "Download",
  <>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </>
);

export const ExternalLink = createIcon(
  "ExternalLink",
  <>
    <path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6" />
    <polyline points="15 3 21 3 21 9" />
    <line x1="10" y1="14" x2="21" y2="3" />
  </>
);

export const File = createIcon(
  "File",
  <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <polyline points="14 2 14 8 20 8" />
  </>
);

export const FileAudio = createIcon(
  "FileAudio",
  <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <polyline points="14 2 14 8 20 8" />
    <circle cx="10.5" cy="16.5" r="1.5" />
    <path d="M12 16.5V12l3-1" />
  </>
);

export const FileCode = createIcon(
  "FileCode",
  <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <polyline points="14 2 14 8 20 8" />
    <polyline points="10 13 8 15 10 17" />
    <polyline points="14 13 16 15 14 17" />
  </>
);

export const FileImage = createIcon(
  "FileImage",
  <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <polyline points="14 2 14 8 20 8" />
    <circle cx="10" cy="13" r="1.5" />
    <path d="m20 17-4.2-4.2a1 1 0 0 0-1.4 0L9 18" />
  </>
);

export const FileText = createIcon(
  "FileText",
  <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <polyline points="14 2 14 8 20 8" />
    <line x1="8" y1="13" x2="16" y2="13" />
    <line x1="8" y1="17" x2="13" y2="17" />
  </>
);

export const FileUp = createIcon(
  "FileUp",
  <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <polyline points="14 2 14 8 20 8" />
    <polyline points="9 15 12 12 15 15" />
    <line x1="12" y1="12" x2="12" y2="18" />
  </>
);

export const FileVideo = createIcon(
  "FileVideo",
  <>
    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8Z" />
    <polyline points="14 2 14 8 20 8" />
    <polygon points="10 12 15 15 10 18 10 12" />
  </>
);

export const Film = createIcon(
  "Film",
  <>
    <rect x="2.5" y="3" width="19" height="18" rx="2" />
    <line x1="7" y1="3" x2="7" y2="21" />
    <line x1="17" y1="3" x2="17" y2="21" />
    <line x1="2.5" y1="12" x2="21.5" y2="12" />
  </>
);

export const FlipHorizontal2 = createIcon(
  "FlipHorizontal2",
  <>
    <path d="m3 7 5 5-5 5V7Z" />
    <path d="m21 7-5 5 5 5V7Z" />
    <line x1="12" y1="4" x2="12" y2="20" />
  </>
);

export const FlipVertical2 = createIcon(
  "FlipVertical2",
  <>
    <path d="m17 3-5 5-5-5h10Z" />
    <path d="m17 21-5-5-5 5h10Z" />
    <line x1="4" y1="12" x2="20" y2="12" />
  </>
);

export const Folder = createIcon(
  "Folder",
  <path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2Z" />
);

export const FolderOpen = createIcon(
  "FolderOpen",
  <path d="M2 19a2 2 0 0 0 2 2h15.5a2 2 0 0 0 1.9-1.4l1.5-5.5A1.5 1.5 0 0 0 21.5 12H7.2a1.5 1.5 0 0 0-1.4 1L3 19V5a2 2 0 0 1 2-2h4.2l2 2.5H19a2 2 0 0 1 2 2v4.5" />
);

export const Gauge = createIcon(
  "Gauge",
  <>
    <path d="M12 14 16 10" />
    <path d="M3.3 19a10 10 0 1 1 17.4 0" />
  </>
);

export const HelpCircle = createIcon(
  "HelpCircle",
  <>
    <circle cx="12" cy="12" r="9.5" />
    <path d="M9.2 9.2a3 3 0 1 1 4.4 2.6c-.9.5-1.6 1.1-1.6 2.2" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </>
);

export const Inbox = createIcon(
  "Inbox",
  <>
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.4 5.1 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.4-6.9A2 2 0 0 0 16.8 4H7.2a2 2 0 0 0-1.8 1.1Z" />
  </>
);

export const Info = createIcon(
  "Info",
  <>
    <circle cx="12" cy="12" r="9.5" />
    <line x1="12" y1="16" x2="12" y2="12" />
    <line x1="12" y1="8.5" x2="12.01" y2="8.5" />
  </>
);

export const ListMusic = createIcon(
  "ListMusic",
  <>
    <line x1="3" y1="6" x2="13" y2="6" />
    <line x1="3" y1="12" x2="13" y2="12" />
    <line x1="3" y1="18" x2="9" y2="18" />
    <circle cx="16.5" cy="17.5" r="2.5" />
    <path d="M19 17.5V6l3-1" />
  </>
);

export const Loader2 = createIcon(
  "Loader2",
  <path d="M21 12a9 9 0 1 1-6.2-8.56" />
);

export const Lock = createIcon(
  "Lock",
  <>
    <rect x="4" y="11" width="16" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </>
);

export const Maximize2 = createIcon(
  "Maximize2",
  <>
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </>
);

export const Minimize2 = createIcon(
  "Minimize2",
  <>
    <polyline points="4 14 10 14 10 20" />
    <polyline points="20 10 14 10 14 4" />
    <line x1="14" y1="10" x2="21" y2="3" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </>
);

export const Minus = createIcon("Minus", <line x1="5" y1="12" x2="19" y2="12" />);

export const MonitorUp = createIcon(
  "MonitorUp",
  <>
    <rect x="2" y="3" width="20" height="14" rx="2" />
    <line x1="8" y1="21" x2="16" y2="21" />
    <line x1="12" y1="17" x2="12" y2="21" />
    <polyline points="9 10 12 7 15 10" />
    <line x1="12" y1="7" x2="12" y2="13" />
  </>
);

export const Music = createIcon(
  "Music",
  <>
    <path d="M9 18V5l12-2v13" />
    <circle cx="6" cy="18" r="3" />
    <circle cx="18" cy="16" r="3" />
  </>
);

export const PanelLeftClose = createIcon(
  "PanelLeftClose",
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <line x1="9" y1="3" x2="9" y2="21" />
    <polyline points="16 15 13 12 16 9" />
  </>
);

export const PanelLeftOpen = createIcon(
  "PanelLeftOpen",
  <>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <line x1="9" y1="3" x2="9" y2="21" />
    <polyline points="13 9 16 12 13 15" />
  </>
);

export const Pause = createIcon(
  "Pause",
  <>
    <rect x="6" y="4" width="4" height="16" rx="1" />
    <rect x="14" y="4" width="4" height="16" rx="1" />
  </>
);

export const Phone = createIcon(
  "Phone",
  <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.4 2.1L8.1 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7A2 2 0 0 1 22 16.9Z" />
);

export const PictureInPicture2 = createIcon(
  "PictureInPicture2",
  <>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <rect x="12" y="12" width="7" height="5" rx="1" />
  </>
);

export const Pipette = createIcon(
  "Pipette",
  <>
    <path d="m2 22 1-1h3l9-9" />
    <path d="M3 21v-3l9-9" />
    <path d="m15 6 3.4-3.4a2.1 2.1 0 1 1 3 3L18 9l.4.4a2.1 2.1 0 1 1-3 3l-3.8-3.8a2.1 2.1 0 1 1 3-3L15 6Z" />
  </>
);

export const Play = createIcon("Play", <polygon points="6 4 20 12 6 20 6 4" />);

export const Plus = createIcon(
  "Plus",
  <>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </>
);

export const RefreshCw = createIcon(
  "RefreshCw",
  <>
    <path d="M21 12a9 9 0 0 1-15.4 6.4L3 16" />
    <path d="M3 12a9 9 0 0 1 15.4-6.4L21 8" />
    <polyline points="21 3 21 8 16 8" />
    <polyline points="3 21 3 16 8 16" />
  </>
);

export const Repeat = createIcon(
  "Repeat",
  <>
    <polyline points="17 2 21 6 17 10" />
    <path d="M3 11V9a3 3 0 0 1 3-3h15" />
    <polyline points="7 22 3 18 7 14" />
    <path d="M21 13v2a3 3 0 0 1-3 3H3" />
  </>
);

export const Repeat1 = createIcon(
  "Repeat1",
  <>
    <polyline points="17 2 21 6 17 10" />
    <path d="M3 11V9a3 3 0 0 1 3-3h15" />
    <polyline points="7 22 3 18 7 14" />
    <path d="M21 13v2a3 3 0 0 1-3 3H3" />
    <path d="M11 10h1v4" />
  </>
);

export const RotateCcw = createIcon(
  "RotateCcw",
  <>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <polyline points="3 3 3 8 8 8" />
  </>
);

export const RotateCw = createIcon(
  "RotateCw",
  <>
    <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
    <polyline points="21 3 21 8 16 8" />
  </>
);

export const Search = createIcon(
  "Search",
  <>
    <circle cx="11" cy="11" r="7.5" />
    <line x1="20.5" y1="20.5" x2="16.5" y2="16.5" />
  </>
);

export const ServerCrash = createIcon(
  "ServerCrash",
  <>
    <rect x="3" y="3" width="18" height="7" rx="1.5" />
    <rect x="3" y="14" width="18" height="7" rx="1.5" />
    <line x1="7" y1="6.5" x2="7.01" y2="6.5" />
    <line x1="7" y1="17.5" x2="7.01" y2="17.5" />
    <path d="m14 14-2 3h4l-2 4" />
  </>
);

export const ShieldAlert = createIcon(
  "ShieldAlert",
  <>
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10Z" />
    <line x1="12" y1="8" x2="12" y2="12" />
    <line x1="12" y1="16" x2="12.01" y2="16" />
  </>
);

export const Shuffle = createIcon(
  "Shuffle",
  <>
    <polyline points="16 3 21 3 21 8" />
    <line x1="4" y1="20" x2="21" y2="3" />
    <polyline points="21 16 21 21 16 21" />
    <line x1="15" y1="15" x2="21" y2="21" />
    <line x1="4" y1="4" x2="9" y2="9" />
  </>
);

export const SkipBack = createIcon(
  "SkipBack",
  <>
    <polygon points="19 20 9 12 19 4 19 20" />
    <line x1="5" y1="19" x2="5" y2="5" />
  </>
);

export const SkipForward = createIcon(
  "SkipForward",
  <>
    <polygon points="5 4 15 12 5 20 5 4" />
    <line x1="19" y1="5" x2="19" y2="19" />
  </>
);

export const Square = createIcon(
  "Square",
  <rect x="4" y="4" width="16" height="16" rx="2" />
);

export const Star = createIcon(
  "Star",
  <polygon points="12 2.5 14.9 8.6 21.6 9.5 16.8 14.1 18 20.8 12 17.6 6 20.8 7.2 14.1 2.4 9.5 9.1 8.6 12 2.5" />
);

export const Subtitles = createIcon(
  "Subtitles",
  <>
    <rect x="2" y="4" width="20" height="16" rx="2" />
    <line x1="6" y1="12" x2="10" y2="12" />
    <line x1="13" y1="12" x2="18" y2="12" />
    <line x1="6" y1="16" x2="13" y2="16" />
    <line x1="16" y1="16" x2="18" y2="16" />
  </>
);

export const Trash2 = createIcon(
  "Trash2",
  <>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
    <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    <line x1="10" y1="11" x2="10" y2="17" />
    <line x1="14" y1="11" x2="14" y2="17" />
  </>
);

export const UploadCloud = createIcon(
  "UploadCloud",
  <>
    <path d="M16 16a4 4 0 0 0 1-7.87A6 6 0 0 0 5.3 9.7 4 4 0 0 0 6 17.5" />
    <polyline points="15 13 12 10 9 13" />
    <line x1="12" y1="10" x2="12" y2="20" />
  </>
);

export const Video = createIcon(
  "Video",
  <>
    <polygon points="23 7 16 12 23 17 23 7" />
    <rect x="2" y="5" width="14" height="14" rx="2" />
  </>
);

export const VideoOff = createIcon(
  "VideoOff",
  <>
    <path d="M16 16v1a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2" />
    <path d="M10.5 5H14a2 2 0 0 1 2 2v3.3l1-.7 6-3.6v10l-4-2.5" />
    <line x1="2" y1="2" x2="22" y2="22" />
  </>
);

export const Volume1 = createIcon(
  "Volume1",
  <>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
  </>
);

export const Volume2 = createIcon(
  "Volume2",
  <>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.5 8.5a5 5 0 0 1 0 7" />
    <path d="M19 5a9.5 9.5 0 0 1 0 14" />
  </>
);

export const VolumeX = createIcon(
  "VolumeX",
  <>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="22" y1="9" x2="16" y2="15" />
    <line x1="16" y1="9" x2="22" y2="15" />
  </>
);

export const Wrench = createIcon(
  "Wrench",
  <path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76Z" />
);

export const X = createIcon(
  "X",
  <>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </>
);

export const ZoomIn = createIcon(
  "ZoomIn",
  <>
    <circle cx="11" cy="11" r="7.5" />
    <line x1="20.5" y1="20.5" x2="16.5" y2="16.5" />
    <line x1="11" y1="8" x2="11" y2="14" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </>
);

export const ZoomOut = createIcon(
  "ZoomOut",
  <>
    <circle cx="11" cy="11" r="7.5" />
    <line x1="20.5" y1="20.5" x2="16.5" y2="16.5" />
    <line x1="8" y1="11" x2="14" y2="11" />
  </>
);
