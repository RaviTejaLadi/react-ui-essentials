import "./index.css";

// Theme
export {
  ThemeProvider,
  useTheme,
  DarkModeProvider,
  useDarkMode,
  type ThemeProviderProps,
  type ThemeContextValue,
} from "./components/ThemeProvider/ThemeProvider";

// Shared types
export type { WinVariant, WinStatus, WinSize, WinPlacement, ThemeMode } from "./types/common";

// Typography & Code
export {
  Heading,
  Paragraph,
  Text,
  type HeadingProps,
  type HeadingTag,
  type ParagraphProps,
  type TextProps,
} from "./components/Typography/Typography";
export { default as Code, type CodeProps } from "./components/Code/Code";
export {
  Highlighter,
  TextHighlighter,
  TextHighlighterText,
  TextHighlighterInfo,
  type HighlighterProps,
  type TextHighlighterProps,
  type TextHighlighterTextProps,
} from "./components/Highlighter/Highlighter";

// Buttons & Actions
export {
  default as Button,
  ButtonIcon,
  ButtonText,
  buttonVariants,
  type ButtonProps,
} from "./components/Button/Button";
export { default as CloseButton, type CloseButtonProps } from "./components/CloseButton/CloseButton";
export { default as Link, type LinkProps } from "./components/Link/Link";
export {
  LinkButton,
  LinkBar,
  type LinkButtonProps,
  type LinkBarProps,
  type LinkBarItem,
} from "./components/LinkButton/LinkButton";
export {
  SplitButton,
  FullScreenToggle,
  Ripple,
  type SplitButtonProps,
  type SplitButtonOption,
  type FullScreenToggleProps,
  type RippleProps,
} from "./components/Actions/Actions";

// Layout & Grid
export {
  Box,
  Stack,
  Divider,
  type BoxProps,
  type StackProps,
  type DividerProps,
} from "./components/Layout/Layout";
export {
  Container,
  Row,
  Col,
  Hidden,
  Visible,
  GridProvider,
  GridContext,
  useScreenClass,
  type ContainerProps,
  type RowProps,
  type ColProps,
  type ScreenClass,
  type VisibilityProps,
} from "./components/GridSystem/GridSystem";

// Surfaces & Cards
export {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
  BasicCard,
  FlexibleCard,
  HeaderCard,
  ImageCard,
  MiniCard,
  type CardProps,
} from "./components/Card/Card";
export {
  SectionHeader,
  Fieldset,
  Figure,
  Banner,
  type SectionHeaderProps,
  type FieldsetProps,
  type BannerProps,
} from "./components/Surfaces/Surfaces";
export {
  GridBackground,
  GridLines,
  ContentScrollable,
  Splitter,
  type GridBackgroundProps,
  type ContentScrollableProps,
  type SplitterProps,
} from "./components/Surfaces/LayoutExtras";
export { Accordion, type AccordionProps, type AccordionItemProps } from "./components/Accordion/Accordion";

// Navigation
export {
  Breadcrumb,
  BreadCrumb,
  BreadcrumbItem,
  type BreadcrumbProps,
  type BreadcrumbItemProps,
} from "./components/Breadcrumb/Breadcrumb";
export {
  Tabs,
  Tab,
  TabList,
  type TabsProps,
  type TabProps,
  type TabListProps,
  type TabListItem,
} from "./components/Tabs/Tabs";
export { Drawer, type DrawerProps } from "./components/Drawer/Drawer";
export {
  Navbar,
  Sidebar,
  SideBar,
  type NavbarProps,
  type SidebarProps,
  type SidebarItemProps,
} from "./components/Navigation/Shell";
export {
  SearchBar,
  Pagination,
  TreeView,
  ScrollToTop,
  type SearchBarProps,
  type PaginationProps,
  type TreeViewProps,
  type TreeNode,
  type ScrollToTopProps,
} from "./components/Navigation/Controls";

// Forms & Controls
export {
  Form,
  FormGroup,
  Label,
  Input,
  TextArea,
  NativeSelect,
  Checkbox,
  Radio,
  Switch,
  FormSubmit,
  type FormProps,
  type LabelProps,
  type InputProps,
  type TextAreaProps,
  type NativeSelectProps,
  type CheckboxProps,
  type RadioProps,
  type SwitchProps,
  type FormSubmitProps,
} from "./components/Form/Form";
export {
  Select,
  SelectTrigger,
  SelectValue,
  SelectContent,
  SelectLabel,
  SelectSeparator,
  SelectItem,
  type SelectProps,
  type SelectItemProps,
} from "./components/Select/Select";
export {
  Dropdown,
  CheckboxCard,
  RadioCard,
  Range,
  ColorPicker,
  ColorPaletteGenerator,
  type DropdownProps,
  type DropdownItem,
  type ChoiceCardProps,
  type RangeProps,
  type ColorPickerProps,
  type ColorPaletteGeneratorProps,
} from "./components/Controls/Controls";

// Data Display & Media
export {
  Avatar,
  AvatarImage,
  AvatarFallback,
  Badge,
  BadgeIcon,
  Tag,
  type AvatarProps,
  type BadgeProps,
  type TagProps,
} from "./components/DataDisplay/Badges";
export {
  Table,
  TableList,
  EditableTable,
  type TableListProps,
  type TableListColumn,
  type EditableTableProps,
} from "./components/Table/Table";
export {
  UnOrderedList,
  OrderedList,
  ListGroups,
  JsonViewer,
  type JsonViewerProps,
} from "./components/DataDisplay/ListsAndJson";
export {
  Image,
  ImageViewer,
  Carousel,
  TextCarousel,
  Audio,
  Video,
  video,
  type ImageProps,
  type ImageViewerProps,
  type CarouselProps,
} from "./components/DataDisplay/Media";

// Feedback & Overlays
export { Alert, type AlertProps } from "./components/Alert/Alert";
export { Modal, type ModalProps } from "./components/Modal/Modal";
export {
  Popover,
  PopoverTrigger,
  PopoverContent,
  Tooltip,
  type TooltipProps,
} from "./components/Overlays/PopoverTooltip";
export {
  ToastContainer,
  showToast,
  type ToastContainerProps,
  type ToastItem,
  type ToastPosition,
  type ToastVariant,
  type ShowToastOptions,
} from "./components/Toast/Toast";
export {
  Spinner,
  Progress,
  Skeleton,
  SkeletonTheme,
  NonIdealState,
  type SpinnerProps,
  type ProgressProps,
  type SkeletonProps,
  type NonIdealStateProps,
} from "./components/Feedback/Feedback";

// Hooks
export {
  useBreakpoints,
  useOnlineStatus,
  useLocalStorage,
  usePortal,
  useDynamicVariantsChange,
  useFilteredContent,
  UseFilteredContent,
  useMergedRef,
  type BreakpointsState,
} from "./hooks";

// Utilities
export {
  cn,
  hexToRgb,
  rgbToHex,
  rgbToHsl,
  chunk,
  shuffle,
  getCookie,
  setCookie,
  formatDate,
  getRelativeTime,
  isElementInViewport,
  scrollToTop,
  formatFileSize,
  getFileExtension,
  preloadImage,
  formatCurrency,
  formatNumber,
  omit,
  pick,
  debounce,
  throttle,
  getLocalStorage,
  setLocalStorage,
  capitalize,
  slugify,
  truncate,
  buildUrl,
  getQueryParams,
  isEmail,
  isStrongPassword,
} from "./utils";

// === Extended Components (Windows 11 / Fluent 2 Styled) ===
export * from "./components/ActionBar";
export * from "./components/ActionIcon";
export * from "./components/AlphaSlider";
export * from "./components/AngleSlider";
export * from "./components/AppShell";
export * from "./components/AspectRatio";
export * from "./components/AudioPlayer";
export * from "./components/Autocomplete";
export * from "./components/BackgroundImage";
export * from "./components/Blockquote";
export * from "./components/Burger";
export * from "./components/CameraCapture";
export * from "./components/Cascader";
export * from "./components/Center";
export * from "./components/Chip";
export * from "./components/Collapse";
export * from "./components/ColorInput";
export * from "./components/ColorSwatch";
export * from "./components/ColorWheel";
export * from "./components/Combobox";
export * from "./components/CompareSlider";
export * from "./components/CopyButton";
export * from "./components/Dialog";
export * from "./components/Div";
export * from "./components/DotSeparator";
export * from "./components/DownloadTrigger";
export * from "./components/Empty";
export * from "./components/ErrorPage";
export * from "./components/FileButton";
export * from "./components/FileInput";
export * from "./components/FilePreview";
export * from "./components/FloatingIndicator";
export * from "./components/FloatingWindow";
export * from "./components/Gallery";
export * from "./components/Group";
export * from "./components/HoverCard";
export * from "./components/HueSlider";
export * from "./components/ImageCropper";
export * from "./components/ImageEditor";
export * from "./components/ImageZoom";
export * from "./components/Indicator";
export * from "./components/JsonInput";
export * from "./components/Kbd";
export * from "./components/Lightbox";
export * from "./components/Loader";
export * from "./components/LoadingOverlay";
export * from "./components/Mark";
export * from "./components/Marquee";
export * from "./components/MaskInput";
export * from "./components/MediaPlayer";
export * from "./components/Mentions";
export * from "./components/Menu";
export * from "./components/Menubar";
export * from "./components/MultiSelect";
export * from "./components/NavLink";
export * from "./components/Notification";
export * from "./components/NumberFormatter";
export * from "./components/NumberInput";
export * from "./components/OverflowList";
export * from "./components/Overlay";
export * from "./components/PasswordInput";
export * from "./components/PDFViewer";
export * from "./components/Persona";
export * from "./components/PhoneInput";
export * from "./components/PinInput";
export * from "./components/QRCode";
export * from "./components/RadioGroup";
export * from "./components/RangeSlider";
export * from "./components/Rating";
export * from "./components/RingProgress";
export * from "./components/RollingNumber";
export * from "./components/ScreenCapture";
export * from "./components/SegmentedControl";
export * from "./components/SemiCircleProgress";
export * from "./components/SimpleGrid";
export * from "./components/Slider";
export * from "./components/Spoiler";
export * from "./components/Stat";
export * from "./components/Stepper";
export * from "./components/TableOfContents";
export * from "./components/TagsInput";
export * from "./components/ThemeIcon";
export * from "./components/Timeline";
export * from "./components/Toggle";
export * from "./components/Toolbar";
export * from "./components/Tree";
export * from "./components/TreeSelect";
export * from "./components/UploadPreview";
export * from "./components/VideoPlayer";
export * from "./components/VideoThumbnail";
export * from "./components/Waveform";
