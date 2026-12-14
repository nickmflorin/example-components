export {};

declare module 'react' {
  /**
   * Defines CSS custom properties as keys of {@link CSSProperties}, so a component can publish a
   * design token through the `style` prop.
   *
   * React removed the index signature from this interface deliberately, and names a type assertion
   * or this augmentation as the two ways back in; assertions are disallowed here. The key is a
   * template literal rather than `string`, so every standard property stays closed and a misspelled
   * one is still an error.
   *
   * An augmentation applies only where its file is part of the program, and nothing imports a
   * declaration file that declares no values, so this module is a real one that the `lib/react`
   * barrel re-exports, and every consumer reaching that barrel reaches the augmentation with it.
   */
  interface CSSProperties extends Readonly<Record<`--${string}`, number | string | undefined>> {}
}
