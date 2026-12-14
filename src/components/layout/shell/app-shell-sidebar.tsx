import type { FC, ReactNode } from 'react';
import { Link } from 'react-router';

import type { LucideIcon } from 'lucide-react';

import { cn } from '../../../lib';
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuBadge,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarRail,
} from '../../../shadcn/sidebar';

export type ShellNavItemProps = {
  readonly badge?: null | number;
  /**
   * The accessible label for the badge, such as "3 imports in progress". A bare count needs no
   * extra context in every app, so a plain number omits it.
   */
  readonly badgeAriaLabel?: string;
  /**
   * An internal route, already carrying whatever prefix the app's routing needs.
   *
   * The item renders through a bare {@link Link}, so an app with `($locale)`-prefixed routes
   * localizes the path at the call site with {@link getLocalizedUrl}, and an app without them, such
   * as the admin console, passes a plain path. An external `https://` URL does not belong in the
   * prop, because {@link Link} would treat it as a route.
   */
  readonly href: string;
  readonly icon: LucideIcon;
  readonly isActive: boolean;
  readonly label: string;
};

/**
 * Renders one navigation destination as an element rather than an entry in a config array, so a
 * caller assembles the rail in JSX and each item can carry its own boundary, lazy import or data.
 */
export const ShellNavItem: FC<ShellNavItemProps> = ({
  badge,
  badgeAriaLabel,
  href,
  icon: Icon,
  isActive,
  label,
}) => (
  <SidebarMenuItem>
    <SidebarMenuButton asChild isActive={isActive} tooltip={label}>
      <Link to={href}>
        <Icon />
        {label}
      </Link>
    </SidebarMenuButton>
    {typeof badge === 'number' ? (
      <SidebarMenuBadge aria-label={badgeAriaLabel}>{badge}</SidebarMenuBadge>
    ) : null}
  </SidebarMenuItem>
);

export type ShellNavGroupProps = {
  /**
   * The group's rows: {@link ShellNavItem}s, and anything else that belongs in the same menu.
   */
  readonly children: ReactNode;
  /**
   * The group's heading, which a group short enough not to need one omits.
   */
  readonly label?: string;
};

export const ShellNavGroup: FC<ShellNavGroupProps> = ({ children, label }) => (
  <SidebarGroup data-testid='shell-nav-group'>
    {label === undefined ? null : <SidebarGroupLabel>{label}</SidebarGroupLabel>}
    <SidebarGroupContent>
      <SidebarMenu>{children}</SidebarMenu>
    </SidebarGroupContent>
  </SidebarGroup>
);

export type AppShellSidebarProps = {
  readonly brandHref: string;
  readonly brandName: string;
  readonly brandTagline: null | string;
  /**
   * The rail's `ShellNavGroup`s, in the order they appear.
   */
  readonly children: ReactNode;
  /**
   * The user-menu slot, which belongs to the {@link UserMenu} specifically rather than to any
   * content.
   *
   * The slot takes a `ReactNode` rather than a fixed component, because the dashboard's
   * {@link UserMenu} needs the dashboard's data (theme, locale switcher, user) and the console's needs
   * its own, and the scaffold should know neither.
   */
  readonly footer: ReactNode;
};

/**
 * Renders the shell scaffold shared by the dashboard's console and the admin console: brand header,
 * the nav groups a caller composes, a footer slot and the collapse rail. The caller injects
 * everything app-specific (switchers, dialogs, active-path rules, theme, locale) rather than this
 * component reading it.
 *
 * @deprecated
 *   The logic in this component will soon be incorporated into the {@link Sidebar} component in the
 *   components/navigation directory. This is safe to use for the time being but will be repointed
 *   in the near future.
 */
export const AppShellSidebar: FC<AppShellSidebarProps> = ({
  brandHref,
  brandName,
  brandTagline,
  children,
  footer,
}) => (
  <Sidebar collapsible='icon' variant='inset'>
    <SidebarHeader>
      <SidebarMenu>
        <SidebarMenuItem>
          <SidebarMenuButton asChild size='lg' tooltip={brandName}>
            <Link
              className={cn(
                'flex w-full min-w-0 items-center gap-2',
                'group-data-[collapsible=icon]:justify-center',
              )}
              to={brandHref}
            >
              <div
                className={cn(
                  'flex size-8 shrink-0 items-center justify-center overflow-hidden',
                  'rounded-lg bg-sidebar-primary/10',
                )}
              >
                <span className='size-5' />
              </div>
              <span
                className={cn(
                  'grid min-w-0 flex-1 text-left text-sm leading-tight',
                  'group-data-[collapsible=icon]:sr-only',
                )}
              >
                <span className='truncate font-semibold text-primary'>{brandName}</span>
                {brandTagline ? (
                  <span
                    className={cn(
                      'truncate text-[10px] uppercase tracking-wider',
                      'text-muted-foreground',
                    )}
                  >
                    {brandTagline}
                  </span>
                ) : null}
              </span>
            </Link>
          </SidebarMenuButton>
        </SidebarMenuItem>
      </SidebarMenu>
    </SidebarHeader>
    <SidebarContent>{children}</SidebarContent>
    <SidebarFooter>{footer}</SidebarFooter>
    <SidebarRail />
  </Sidebar>
);
