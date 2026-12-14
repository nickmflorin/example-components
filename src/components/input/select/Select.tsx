import type { FC, ReactElement, ReactNode } from 'react';

import type { SelectPanelProps } from './panel/SelectPanel';
import type { SelectRootBaseProps } from './SelectRoot';
import type { SelectItemContent, SelectMode, SelectState } from './types';

import { SelectPanel } from './panel/SelectPanel';
import { SelectPanelEmpty } from './panel/SelectPanelEmpty';
import { SelectPanelList } from './panel/SelectPanelList';
import { SelectPanelLoading } from './panel/SelectPanelLoading';
import { SelectPanelSearch } from './panel/SelectPanelSearch';
import { SelectInputTrigger } from './SelectInputTrigger';
import { SelectRoot } from './SelectRoot';
import { SelectRootTrigger } from './SelectRootTrigger';
import { selectTriggerMarkOf } from './trigger-marker';

const DefaultSelectTrigger = <SelectInputTrigger />;

type SelectPanelPlacementProps = Pick<SelectPanelProps, 'align' | 'side' | 'sideOffset' | 'width'>;

export interface SelectBaseProps<Mode extends SelectMode, Item, Value extends string = string>
  extends Omit<SelectRootBaseProps<Mode, Item, Value>, 'children'>, SelectPanelPlacementProps {
  /**
   * The trigger that opens the list, as an element or as a function of the select's state.
   *
   * @default <SelectInputTrigger />
   */
  readonly children?: ((state: SelectState<Mode, Item, Value>) => ReactElement) | ReactElement;
  readonly emptyContent?: ReactNode;
  readonly loadingContent?: ReactNode;
  readonly searchPlaceholder?: string;
}

export type SelectProps<
  Mode extends SelectMode,
  Item,
  Value extends string = string,
> = SelectBaseProps<Mode, Item, Value> & SelectItemContent<Item>;

interface SelectContentPanelProps extends SelectPanelPlacementProps {
  readonly emptyContent?: ReactNode;
  readonly hasSearch: boolean;
  readonly loadingContent?: ReactNode;
  readonly searchPlaceholder?: string;
}

const SelectContentPanel: FC<SelectContentPanelProps> = ({
  emptyContent,
  hasSearch,
  loadingContent,
  searchPlaceholder,
  ...props
}) => (
  <SelectPanel
    {...props}
    header={hasSearch ? <SelectPanelSearch placeholder={searchPlaceholder} /> : null}
  >
    <SelectPanelList />
    <SelectPanelLoading>{loadingContent}</SelectPanelLoading>
    <SelectPanelEmpty>{emptyContent}</SelectPanelEmpty>
  </SelectPanel>
);

interface SelectContentProps extends Omit<SelectContentPanelProps, 'hasSearch'> {
  readonly isSearchable: boolean;
  readonly trigger: ReactElement;
}

interface SelectTriggerSlotProps {
  readonly children: ReactElement;
  readonly isMarked: boolean;
}

const SelectTriggerSlot: FC<SelectTriggerSlotProps> = ({ children, isMarked }) => {
  if (isMarked) {
    return children;
  }
  return <SelectRootTrigger asChild>{children}</SelectRootTrigger>;
};

const SelectContent: FC<SelectContentProps> = ({ isSearchable, trigger, ...props }) => {
  const mark = selectTriggerMarkOf(trigger.type);
  return (
    <>
      <SelectTriggerSlot isMarked={mark !== null}>{trigger}</SelectTriggerSlot>
      <SelectContentPanel
        {...props}
        hasSearch={isSearchable ? mark?.hasSearchInput !== true : false}
      />
    </>
  );
};

export const Select = <Mode extends SelectMode, Item, Value extends string>({
  align,
  children = DefaultSelectTrigger,
  emptyContent,
  loadingContent,
  searchPlaceholder,
  side,
  sideOffset,
  width,
  ...props
}: SelectProps<Mode, Item, Value>): ReactElement => (
  <SelectRoot {...props}>
    {state => (
      <SelectContent
        align={align}
        emptyContent={emptyContent}
        isSearchable={state.isSearchable}
        loadingContent={loadingContent}
        searchPlaceholder={searchPlaceholder}
        side={side}
        sideOffset={sideOffset}
        trigger={typeof children === 'function' ? children(state) : children}
        width={width}
      />
    )}
  </SelectRoot>
);
