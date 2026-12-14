/**
 * Defines the statuses a message, a badge or an icon can report, each of which has a tone of its
 * own among the theme's status colors.
 */
export enum Status {
  Empty = 'empty',
  Error = 'error',
  Info = 'info',
  Success = 'success',
  Warning = 'warning',
}

/**
 * Defines the colors a control can take: every status, and the colors that report none.
 */
export enum Color {
  Copper = 'copper',
  Empty = Status.Empty,
  Error = Status.Error,
  Gold = 'gold',
  Info = Status.Info,
  /**
   * The placeholder color of the agent's thinking state, held until the product owner picks the
   * color that state takes.
   */
  Iris = 'iris',
  Muted = 'muted',
  Neutral = 'neutral',
  Orange = 'orange',
  Primary = 'primary',
  PrimaryDull = 'primary-dull',
  Success = Status.Success,
  Warning = Status.Warning,
  White = 'white',
}

type Assert<T extends true> = T;

/**
 * Defines the proof that every status is also a color, so a status added without its color fails
 * to compile here.
 */
export type StatusIsColor = Assert<`${Status}` extends `${Color}` ? true : false>;

/**
 * Defines the looks a colored control can take, from the most emphasis to the least.
 */
export enum ColorVariant {
  Bare = 'bare',
  Ghost = 'ghost',
  Inline = 'inline',
  Outlined = 'outlined',
  Raised = 'raised',
  Soft = 'soft',
  Solid = 'solid',
}

/**
 * Defines the purposes a color is put to, each declared by the theme as a `--role-` variable, with
 * hover and active forms beside it where the role has them.
 */
export enum ColorRole {
  Edge = 'edge',
  Fill = 'fill',
  OnFill = 'on-fill',
  Ring = 'ring',
  Text = 'text',
  Tint = 'tint',
  Wash = 'wash',
}

/**
 * Defines the corner treatments a control can take.
 */
export enum Shape {
  Rounded = 'rounded',
  Square = 'square',
}

/**
 * Defines the font weights a control's label can take.
 */
export enum FontWeight {
  Bold = 'bold',
  Medium = 'medium',
  Regular = 'regular',
  Semibold = 'semibold',
}

/**
 * Defines the font sizes a control's label can take.
 */
export enum FontSize {
  Sm = 'sm',
  Xs = 'xs',
  /**
   * The step between the extra-small and small sizes.
   */
  XsPlus = 'xs-plus',
}

/**
 * Defines the font families a control's label can take.
 */
export enum FontFamily {
  InstrumentSans = 'instrument-sans',
  Montserrat = 'montserrat',
}

/**
 * Defines the size scale the controls share, apart from a control such as a badge that keeps a
 * scale of its own in {@link BadgeSize}.
 */
export enum ControlSize {
  Lg = 'lg',
  Md = 'md',
  Sm = 'sm',
  Xl = 'xl',
  Xs = 'xs',
  XsPlus = 'xs-plus',
  Xxs = 'xxs',
}

/**
 * Defines the box sizes a checkbox can take, on a scale of its own apart from {@link ControlSize}.
 */
export enum CheckboxSize {
  Lg = 'lg',
  Md = 'md',
  Sm = 'sm',
  Xl = 'xl',
  Xs = 'xs',
}

/**
 * Defines the sizes an icon can take.
 */
export enum IconSize {
  Lg = 'lg',
  Md = 'md',
  Sm = 'sm',
  Xl = 'xl',
  Xs = 'xs',
}
