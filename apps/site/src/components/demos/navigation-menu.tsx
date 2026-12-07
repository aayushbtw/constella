import {
  AlertCircleIcon,
  CheckmarkCircle02Icon,
  DashedLineCircleIcon,
} from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import * as stylex from "@stylexjs/stylex";

import {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuIndicator,
  NavigationMenuItem,
  NavigationMenuLink,
  NavigationMenuLinkIcon,
  NavigationMenuList,
  NavigationMenuTrigger,
} from "@/components/primitives/navigation-menu";
import { Text } from "@/components/typography/text";
import { sizes, strokes } from "@/lib/constella/tokens.stylex";
import { DemoRow } from "~/components/demos/frame";

const styles = stylex.create({
  list: {
    display: "grid",
    listStyle: "none",
    marginBlock: 0,
    marginInline: 0,
    paddingBlock: 0,
    paddingInline: 0,
  },
  guides: {
    width: sizes.measure,
  },
  components: {
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    width: `calc(${sizes.measure} * 1.5)`,
  },
  statuses: {
    width: sizes.menuLg,
  },
});

interface Page {
  description: string;
  href: string;
  title: string;
}

interface Copy {
  components: string;
  componentPages: Page[];
  docs: string;
  gettingStarted: string;
  guides: Page[];
  label: string;
  statuses: { done: string; toDo: string; backlog: string };
  withIcon: string;
}

const english: Copy = {
  componentPages: [
    {
      description:
        "A modal dialog that interrupts with important content and waits for a response.",
      href: "#alert-dialog",
      title: "Alert Dialog",
    },
    {
      description:
        "Previews what a link points to, for readers who rest on it.",
      href: "#hover-card",
      title: "Hover Card",
    },
    {
      description: "Shows how far along a task is, like an upload.",
      href: "#progress",
      title: "Progress",
    },
    {
      description: "Scrolls its content with an overlay scrollbar.",
      href: "#scroll-area",
      title: "Scroll Area",
    },
    {
      description:
        "Shows one panel of content at a time, picked from a row of tabs.",
      href: "#tabs",
      title: "Tabs",
    },
    {
      description:
        "A short label for a control, shown on hover or keyboard focus.",
      href: "#tooltip",
      title: "Tooltip",
    },
  ],
  components: "Components",
  docs: "Docs",
  gettingStarted: "Getting started",
  guides: [
    {
      description: "Components you copy into your app and own.",
      href: "#introduction",
      title: "Introduction",
    },
    {
      description: "How to install the dependencies and structure your app.",
      href: "#installation",
      title: "Installation",
    },
    {
      description: "Styles for headings, paragraphs, lists and more.",
      href: "#typography",
      title: "Typography",
    },
  ],
  label: "Site",
  statuses: { backlog: "Backlog", done: "Done", toDo: "To Do" },
  withIcon: "With Icon",
};

const arabic: Copy = {
  componentPages: [
    {
      description: "حوار يقطع العمل بمحتوى مهم وينتظر الرد.",
      href: "#alert-dialog",
      title: "حوار التنبيه",
    },
    {
      description: "يعرض ما يشير إليه الرابط لمن يتوقف عنده.",
      href: "#hover-card",
      title: "بطاقة التحويم",
    },
    {
      description: "يعرض مدى تقدم مهمة، مثل الرفع.",
      href: "#progress",
      title: "التقدم",
    },
    {
      description: "يمرر محتواه بشريط تمرير عائم.",
      href: "#scroll-area",
      title: "منطقة التمرير",
    },
    {
      description: "يعرض لوحة واحدة في كل مرة، تختارها من صف تبويبات.",
      href: "#tabs",
      title: "التبويبات",
    },
    {
      description: "تسمية قصيرة لعنصر تحكم، تظهر عند التحويم أو التركيز.",
      href: "#tooltip",
      title: "تلميح",
    },
  ],
  components: "المكونات",
  docs: "الوثائق",
  gettingStarted: "البدء",
  guides: [
    {
      description: "مكونات تنسخها إلى تطبيقك وتملكها.",
      href: "#introduction",
      title: "مقدمة",
    },
    {
      description: "كيفية تثبيت التبعيات وتنظيم تطبيقك.",
      href: "#installation",
      title: "التثبيت",
    },
    {
      description: "أنماط للعناوين والفقرات والقوائم وغيرها.",
      href: "#typography",
      title: "الطباعة",
    },
  ],
  label: "الرئيسية",
  statuses: { backlog: "قائمة الانتظار", done: "منجز", toDo: "المهام" },
  withIcon: "مع أيقونة",
};

function PageLink({ page }: { page: Page }) {
  return (
    <li>
      <NavigationMenuLink href={page.href}>
        <Text weight="medium">{page.title}</Text>
        <Text color="secondary" truncate={2}>
          {page.description}
        </Text>
      </NavigationMenuLink>
    </li>
  );
}

function StatusLink({
  icon,
  label,
}: {
  icon: typeof AlertCircleIcon;
  label: string;
}) {
  return (
    <li>
      <NavigationMenuLink href={`#${label}`}>
        <NavigationMenuLinkIcon>
          <HugeiconsIcon
            icon={icon}
            size={sizes.icon}
            strokeWidth={Number(strokes.icon)}
          />
        </NavigationMenuLinkIcon>
        {label}
      </NavigationMenuLink>
    </li>
  );
}

function Menu({ copy }: { copy: Copy }) {
  return (
    <NavigationMenu aria-label={copy.label}>
      <NavigationMenuList>
        <NavigationMenuItem value="getting-started">
          <NavigationMenuTrigger>{copy.gettingStarted}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul {...stylex.props(styles.list, styles.guides)}>
              {copy.guides.map((page) => (
                <PageLink key={page.href} page={page} />
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="components">
          <NavigationMenuTrigger>{copy.components}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul {...stylex.props(styles.list, styles.components)}>
              {copy.componentPages.map((page) => (
                <PageLink key={page.href} page={page} />
              ))}
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem value="with-icon">
          <NavigationMenuTrigger>{copy.withIcon}</NavigationMenuTrigger>
          <NavigationMenuContent>
            <ul {...stylex.props(styles.list, styles.statuses)}>
              <StatusLink
                icon={AlertCircleIcon}
                label={copy.statuses.backlog}
              />
              <StatusLink
                icon={DashedLineCircleIcon}
                label={copy.statuses.toDo}
              />
              <StatusLink
                icon={CheckmarkCircle02Icon}
                label={copy.statuses.done}
              />
            </ul>
          </NavigationMenuContent>
        </NavigationMenuItem>
        <NavigationMenuItem>
          <NavigationMenuLink href="#docs">{copy.docs}</NavigationMenuLink>
        </NavigationMenuItem>
      </NavigationMenuList>
    </NavigationMenu>
  );
}

function NavigationMenuDemo() {
  return (
    <DemoRow>
      <Menu copy={english} />
    </DemoRow>
  );
}

function NavigationMenuRtlDemo() {
  return (
    <DemoRow dir="rtl" lang="ar">
      <Menu copy={arabic} />
    </DemoRow>
  );
}

function NavigationMenuIndicatorDemo() {
  return (
    <DemoRow>
      <NavigationMenu aria-label="Product">
        <NavigationMenuList>
          <NavigationMenuItem value="guides">
            <NavigationMenuTrigger>Guides</NavigationMenuTrigger>
            <NavigationMenuContent>
              <ul {...stylex.props(styles.list, styles.guides)}>
                {english.guides.map((page) => (
                  <PageLink key={page.href} page={page} />
                ))}
              </ul>
            </NavigationMenuContent>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink current href="#components">
              Components
            </NavigationMenuLink>
          </NavigationMenuItem>
          <NavigationMenuItem>
            <NavigationMenuLink href="#blocks">Blocks</NavigationMenuLink>
          </NavigationMenuItem>
        </NavigationMenuList>
        <NavigationMenuIndicator />
      </NavigationMenu>
    </DemoRow>
  );
}

export {
  NavigationMenuDemo,
  NavigationMenuIndicatorDemo,
  NavigationMenuRtlDemo,
};
