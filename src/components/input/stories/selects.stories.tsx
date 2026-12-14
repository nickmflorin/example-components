import type { FC, JSX } from 'react';
import { useState } from 'react';

import type { ButtonProps } from '../../buttons/Button';
import type { SelectBaseProps } from '../select/Select';
import type { Meta, StoryObj } from '@storybook/react-vite';

import { Button } from '../../buttons/Button';
import { FloatingAlign, FloatingSide } from '../../floating/types';
import { MenuItemAvatar } from '../../menus/items/MenuItemAvatar';
import { SelectionMark, SelectionMarkSide } from '../../menus/items/types';
import { useSelect } from '../select/hooks/use-select';
import { SelectPanel } from '../select/panel/SelectPanel';
import { SelectPanelFooter } from '../select/panel/SelectPanelFooter';
import { SelectPanelList } from '../select/panel/SelectPanelList';
import { Select } from '../select/Select';
import { SelectButton } from '../select/SelectButton';
import { SelectButtonTrigger } from '../select/SelectButtonTrigger';
import { SelectChipsTrigger } from '../select/SelectChipsTrigger';
import { SelectInputTrigger } from '../select/SelectInputTrigger';
import { SelectRoot } from '../select/SelectRoot';
import { SelectRootTrigger } from '../select/SelectRootTrigger';
import { SelectMode } from '../select/types';

interface StoryItem {
  readonly id: string;
  readonly name: string;
}

const StoryItems: readonly StoryItem[] = [
  { id: 'breck', name: 'Dr. Andrew Breck' },
  { id: 'thiel', name: 'Sofia Thiel' },
  { id: 'yost', name: 'Marcus Yost' },
  { id: 'okafor', name: 'Ada Okafor' },
  { id: 'lind', name: 'Ellen Lind' },
];

const NoItems: readonly StoryItem[] = [];

const itemId = (item: StoryItem): string => item.id;

const itemName = (item: StoryItem): string => item.name;

const StoryItemCountButton: FC<ButtonProps> = props => {
  const { clear, selectedItems } = useSelect();
  return (
    <span className='flex items-center gap-2'>
      <Button {...props}>Pick Items ({selectedItems.length})</Button>
      <Button onClick={clear} variant='ghost'>
        Clear Items
      </Button>
    </span>
  );
};

interface StoryCoach {
  readonly id: string;
  readonly name: string;
}

const StoryCoaches: readonly StoryCoach[] = [
  { id: 'baker', name: 'Helen Baker' },
  { id: 'fisher', name: 'Owen Fisher' },
  { id: 'stone', name: 'Clara Stone' },
  { id: 'miller', name: 'Ruth Miller' },
  { id: 'lane', name: 'Victor Lane' },
];

const coachId = (coach: StoryCoach): string => coach.id;

const coachName = (coach: StoryCoach): string => coach.name;

type StoryCoachSelectProps<Mode extends SelectMode> = Omit<
  SelectBaseProps<Mode, StoryCoach>,
  'getItemLabel' | 'getItemValue' | 'items'
>;

const StoryCoachSelect = <Mode extends SelectMode>(
  props: StoryCoachSelectProps<Mode>,
): JSX.Element => (
  <Select
    {...props}
    getItemIcon={coach => <MenuItemAvatar name={coach.name} />}
    getItemLabel={coachName}
    getItemValue={coachId}
    items={StoryCoaches}
  />
);

const StoryCoachSelects = (): JSX.Element => {
  const [lead, setLead] = useState<null | string>(null);
  const [panel, setPanel] = useState<readonly string[]>([]);
  return (
    <div className='flex gap-4'>
      <StoryCoachSelect mode={SelectMode.Single} onChange={setLead} value={lead}>
        {({ selectedItems }) => <Button>{selectedItems.at(0)?.name ?? 'Pick Lead Coach'}</Button>}
      </StoryCoachSelect>
      <StoryCoachSelect isSearchable mode={SelectMode.Multi} onChange={setPanel} value={panel}>
        <SelectChipsTrigger className='w-80' placeholder='Search coaches' />
      </StoryCoachSelect>
    </div>
  );
};

const meta = { title: 'ui/Selects' } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

export const Single: Story = {
  render: () => (
    <Select
      getItemLabel={itemName}
      getItemValue={itemId}
      items={StoryItems}
      mode={SelectMode.Single}
      placeholder='Pick an item'
    />
  ),
};

export const SingleNullable: Story = {
  render: () => (
    <Select
      defaultValue='thiel'
      getItemLabel={itemName}
      getItemValue={itemId}
      items={StoryItems}
      mode={SelectMode.SingleNullable}
      placeholder='Any item'
    >
      <SelectInputTrigger className='w-64' />
    </Select>
  ),
};

export const Multi: Story = {
  render: () => (
    <Select
      defaultValue={['thiel', 'yost']}
      getItemLabel={itemName}
      getItemValue={itemId}
      items={StoryItems}
      mode={SelectMode.Multi}
      placeholder='Pick items'
    >
      <SelectInputTrigger className='w-64' />
    </Select>
  ),
};

export const Searchable: Story = {
  render: () => (
    <Select
      emptyContent='No item matches the search.'
      getItemLabel={itemName}
      getItemValue={itemId}
      isSearchable
      items={StoryItems}
      mode={SelectMode.Single}
      placeholder='Pick an item'
      searchPlaceholder='Search items'
    >
      <SelectInputTrigger className='w-64' />
    </Select>
  ),
};

export const RowSettings: Story = {
  render: () => (
    <div className='flex gap-4'>
      <Select
        getItemLabel={itemName}
        getItemValue={itemId}
        isSelectedTinted={false}
        items={StoryItems}
        mode={SelectMode.Single}
        placeholder='No tint'
      >
        <SelectInputTrigger className='w-64' />
      </Select>
      <Select
        getItemLabel={itemName}
        getItemValue={itemId}
        items={StoryItems}
        mode={SelectMode.Multi}
        placeholder='Trailing check'
        selectionMark={SelectionMark.Check}
        selectionMarkSide={SelectionMarkSide.End}
      >
        <SelectInputTrigger className='w-64' />
      </Select>
      <Select
        getItemLabel={itemName}
        getItemValue={itemId}
        items={StoryItems}
        mode={SelectMode.Single}
        placeholder='Stays open'
        shouldCloseOnChoice={false}
      >
        <SelectInputTrigger className='w-64' />
      </Select>
    </div>
  ),
};

export const ButtonTrigger: Story = {
  render: () => (
    <Select
      getItemLabel={itemName}
      getItemValue={itemId}
      items={StoryItems}
      mode={SelectMode.Single}
      placeholder='Choose Item'
      width='content'
    >
      <SelectButtonTrigger />
    </Select>
  ),
};

export const ChipsTrigger: Story = {
  render: () => (
    <Select
      defaultValue={['breck', 'thiel']}
      emptyContent='No item matches the search.'
      getItemLabel={itemName}
      getItemValue={itemId}
      isSearchable
      items={StoryItems}
      mode={SelectMode.Multi}
    >
      <SelectChipsTrigger
        chipRemoveLabel='Remove item'
        className='w-80'
        placeholder='Search items'
      />
    </Select>
  ),
};

export const RenderPropTrigger: Story = {
  render: () => (
    <Select
      getItemLabel={itemName}
      getItemValue={itemId}
      items={StoryItems}
      mode={SelectMode.Multi}
      width='md'
    >
      {({ isOpen, selectedItems }) => (
        <Button variant={isOpen ? 'soft' : 'solid'}>Pick Items ({selectedItems.length})</Button>
      )}
    </Select>
  ),
};

export const ElementTrigger: Story = {
  render: () => (
    <Select
      getItemLabel={itemName}
      getItemValue={itemId}
      items={StoryItems}
      mode={SelectMode.Multi}
      width='md'
    >
      <Button>Pick Items</Button>
    </Select>
  ),
};

export const HookTrigger: Story = {
  render: () => (
    <Select
      getItemLabel={itemName}
      getItemValue={itemId}
      items={StoryItems}
      mode={SelectMode.Multi}
      width='md'
    >
      <StoryItemCountButton />
    </Select>
  ),
};

export const Placement: Story = {
  render: () => (
    <div className='flex gap-4 pt-64'>
      <Select
        getItemLabel={itemName}
        getItemValue={itemId}
        items={StoryItems}
        mode={SelectMode.Single}
        placeholder='Opens above'
        side={FloatingSide.Top}
      >
        <SelectInputTrigger className='w-64' />
      </Select>
      <Select
        align={FloatingAlign.End}
        getItemLabel={itemName}
        getItemValue={itemId}
        items={StoryItems}
        mode={SelectMode.Single}
        placeholder='Wide, end-aligned'
        width='lg'
      >
        <SelectInputTrigger className='w-40' />
      </Select>
    </div>
  ),
};

export const CustomLayout: Story = {
  render: () => (
    <SelectRoot
      getItemLabel={itemName}
      getItemValue={itemId}
      items={StoryItems}
      mode={SelectMode.Multi}
    >
      {({ selectedItems }) => (
        <>
          <SelectRootTrigger asChild>
            <SelectButton className='w-64' placeholder='Pick items'>
              {selectedItems.length === 0 ? null : `${selectedItems.length} selected`}
            </SelectButton>
          </SelectRootTrigger>
          <SelectPanel
            footer={
              <SelectPanelFooter>
                <Button size='sm'>Apply</Button>
              </SelectPanelFooter>
            }
          >
            <SelectPanelList />
          </SelectPanel>
        </>
      )}
    </SelectRoot>
  ),
};

export const Loading: Story = {
  render: () => (
    <Select
      getItemLabel={itemName}
      getItemValue={itemId}
      isDefaultOpen
      isLoading
      items={NoItems}
      loadingContent='Loading items'
      mode={SelectMode.Single}
      placeholder='Pick an item'
    >
      <SelectInputTrigger className='w-64' />
    </Select>
  ),
};

export const Empty: Story = {
  render: () => (
    <Select
      emptyContent='No items yet.'
      getItemLabel={itemName}
      getItemValue={itemId}
      isDefaultOpen
      items={NoItems}
      mode={SelectMode.Single}
      placeholder='Pick an item'
    >
      <SelectInputTrigger className='w-64' />
    </Select>
  ),
};

export const DomainWrapper: Story = {
  render: () => <StoryCoachSelects />,
};
