import type { ComponentProps, DOMAttributes, FC, ReactElement, ReactNode } from 'react';
import { cloneElement, isValidElement } from 'react';

import type { IconSize } from '../../appearance/enums';
import type { IconSource } from '../../lib/icons';

import { mergeAxes } from '../../appearance/precedence';
import { IconSizeClasses } from '../../appearance/sizes';
import { cn } from '../../lib/class-names';
import { isIconComponent } from '../../lib/icons';
import { Spinner } from '../loading/Spinner';

/**
 * Defines what an icon slot forwards onto the icon it renders: the presentation surface of an
 * `svg`, without the handlers, the children or the ref.
 *
 * Those three come out because the component's two branches disagree about what they belong to: a
 * component source is typed over `SVGSVGElement` and an element source may be any element, and an
 * event handler or a ref names its element, so no one declaration satisfies both. Nothing is lost
 * by it: an icon is decorative, and the control around it owns the interaction.
 */
type ForwardedIconProps = Omit<ComponentProps<'svg'>, 'ref' | keyof DOMAttributes<SVGSVGElement>>;

export interface IconProps extends ForwardedIconProps {
  readonly icon: IconSource;
  /**
   * The loading state, under which a {@link Spinner} renders in place of the icon.
   */
  readonly isLoading?: boolean;
  readonly size?: `${IconSize}`;
}

interface StylableElementProps {
  readonly children?: ReactNode;
  readonly className?: string;
}

const isStylableElement = (value: IconSource): value is ReactElement<StylableElementProps> =>
  isValidElement(value) &&
  typeof value.props === 'object' &&
  value.props !== null &&
  (!('className' in value.props) ||
    value.props.className === undefined ||
    typeof value.props.className === 'string');

/**
 * Renders an icon from a component or an element, or a spinner in its place while loading.
 *
 * The spinner is built from only the `className` passed to `Icon`, never from an element icon's own
 * classes or props: a fill class on a glyph would turn the spinner's arc into a filled crescent,
 * and the element's `id` would be duplicated. A size carried only by an element icon's own class
 * therefore does not reach the spinner, so an icon keeps its size while loading only when `size`
 * is passed.
 */
export const Icon: FC<IconProps> = ({ className, icon, isLoading, size, ...props }) => {
  const {
    children,
    className: ownClassName,
    ...ownProps
  }: StylableElementProps = isStylableElement(icon) ? icon.props : {};
  const mergedClassName = ownClassName === undefined ? className : cn(ownClassName, className);

  const sizeClassName = (base: string | undefined) =>
    size === undefined
      ? base
      : mergeAxes('Icon', base, {
          size: { fallback: size, record: IconSizeClasses, value: size },
        });

  if (isLoading === true) {
    return <Spinner {...props} className={sizeClassName(className)} data-loading='' />;
  }
  const glyphProps = { ...props, ...ownProps, className: sizeClassName(mergedClassName) };
  if (isIconComponent(icon)) {
    const IconComponent = icon;
    return <IconComponent {...glyphProps} />;
  }
  if (isStylableElement(icon)) {
    return cloneElement(icon, glyphProps);
  }
  return icon;
};
