import type { ReactNode } from 'react';

import { Moon, Sun } from 'lucide-react';

import { cn } from '../../../lib';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '../../../shadcn/dropdown-menu';
import { SidebarMenuButton, useSidebar } from '../../../shadcn/sidebar';
import { Avatar } from '../../avatars/Avatar';
import { Icon } from '../../icons/Icon';
import { DropdownMenuItem } from '../../menus/DropdownMenuItem';

export interface UserMenuUser {
  readonly email?: null | string;
  readonly id: string;
  readonly username?: null | string;
}

export interface UserMenuProps {
  /**
   * The items rendered under the menu's last separator, such as the app's sign-out item.
   *
   * A slot rather than a link and a label, because signing out is an app's decision about its auth
   * routes and its router, and this menu imports neither. Omit it and the separator goes with it.
   */
  readonly actions?: ReactNode;
  /**
   * The locale control, if the app has one, rendered into the menu's own row.
   *
   * The menu's arrow keys skip a control in this row, so a picker that the keyboard must reach goes
   * in `actions` as a menu item instead.
   */
  readonly localeControl?: ReactNode;
  /**
   * The theme control, if the app has one to offer.
   *
   * The control is bundled as a single object rather than three separate optional props so a caller
   * cannot supply `isDark` without `onToggleTheme` (or the reverse), since the three only ever make
   * sense together. An app with no theme choice to make omits the whole object, because a toggle
   * rendered with nothing behind it puts a dead control in front of whoever is using the app.
   */
  readonly theme?: {
    readonly isDark: boolean;
    readonly onToggleTheme: () => void;
    /**
     * The label already resolved to "Dark mode" or "Light mode" (or the app's translation of
     * either) by the caller, since text is injected and never read here.
     */
    readonly themeToggleLabel: string;
  };
  readonly user: UserMenuUser;
}

const avatarNameFor = (user: UserMenuUser): string =>
  user.username || user.email?.split('@').at(0) || user.id;

function displayNameFor(user: UserMenuUser): string {
  return user.username?.trim() || user.email?.trim() || user.id;
}

export const UserMenu = ({ actions, localeControl, theme, user }: UserMenuProps) => {
  const { isMobile } = useSidebar();
  const displayName = displayNameFor(user);
  const email = user.email?.trim() ?? '';
  const avatarName = avatarNameFor(user);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <SidebarMenuButton
          className={cn(
            'data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground',
          )}
          size='lg'
        >
          <Avatar name={avatarName} size='xxs' />
          <div className='grid flex-1 text-left text-sm leading-tight'>
            <span className='truncate font-medium'>{displayName}</span>
            <span className='truncate text-xs text-muted-foreground'>{email || '—'}</span>
          </div>
        </SidebarMenuButton>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align='end'
        className='w-(--radix-dropdown-menu-trigger-width) min-w-56 rounded-lg'
        side={isMobile ? 'bottom' : 'right'}
        sideOffset={4}
      >
        <DropdownMenuLabel className='p-0 font-normal'>
          <div className='flex items-center gap-2 px-1 py-1.5 text-left text-sm'>
            <Avatar name={avatarName} size='xxs' />
            <div className='grid flex-1 text-left text-sm leading-tight'>
              <span className='truncate font-medium'>{displayName}</span>
              <span className='truncate text-xs text-muted-foreground'>{email || '—'}</span>
            </div>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />
        {theme ? (
          <DropdownMenuItem
            icon={<Icon icon={theme.isDark ? Sun : Moon} />}
            onSelect={event => {
              event.preventDefault();
              theme.onToggleTheme();
            }}
            title={theme.themeToggleLabel}
          />
        ) : null}
        {localeControl === undefined ? null : <div className='px-2 py-1.5'>{localeControl}</div>}
        {actions === undefined ? null : (
          <>
            <DropdownMenuSeparator />
            {actions}
          </>
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
