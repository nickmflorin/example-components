import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { Dropzone } from '../Dropzone';

const Prompt = 'Drop files here';

const makeFile = (name = 'notes.pdf'): File =>
  new File(['the contents'], name, { type: 'application/pdf' });

describe('Dropzone', () => {
  it('renders its children on the surface', () => {
    render(<Dropzone onFilesSelected={vi.fn()}>{Prompt}</Dropzone>);
    expect(screen.getByText(Prompt)).toBeInTheDocument();
  });

  it('binds the surface to the multiple file input the keyboard path relies on', () => {
    render(<Dropzone onFilesSelected={vi.fn()}>{Prompt}</Dropzone>);
    const input = screen.getByLabelText(Prompt);
    expect(input).toHaveAttribute('type', 'file');
    expect(input).toHaveAttribute('multiple');
  });

  it('reports the files chosen through the browse dialog', async () => {
    expect.hasAssertions();
    const onFilesSelected = vi.fn();
    const file = makeFile();
    render(<Dropzone onFilesSelected={onFilesSelected}>{Prompt}</Dropzone>);

    await userEvent.upload(screen.getByLabelText(Prompt), file);

    expect(onFilesSelected).toHaveBeenCalledWith([file]);
  });

  it('empties the input, so the same file can be chosen again after a failure', async () => {
    expect.hasAssertions();
    const onFilesSelected = vi.fn();
    const file = makeFile();
    render(<Dropzone onFilesSelected={onFilesSelected}>{Prompt}</Dropzone>);
    const input = screen.getByLabelText(Prompt);

    await userEvent.upload(input, file);
    await userEvent.upload(input, file);

    expect(onFilesSelected).toHaveBeenCalledTimes(2);
  });

  it('reports an empty selection where the browser hands over no file list at all', () => {
    const onFilesSelected = vi.fn();
    render(<Dropzone onFilesSelected={onFilesSelected}>{Prompt}</Dropzone>);
    fireEvent.change(screen.getByLabelText(Prompt), { target: { files: null } });
    expect(onFilesSelected).toHaveBeenCalledWith([]);
  });

  it('reports the files dropped onto it', () => {
    const onFilesSelected = vi.fn();
    const file = makeFile();
    render(
      <Dropzone data-testid='zone' onFilesSelected={onFilesSelected}>
        {Prompt}
      </Dropzone>,
    );

    fireEvent.drop(screen.getByTestId('zone'), { dataTransfer: { files: [file] } });

    expect(onFilesSelected).toHaveBeenCalledWith([file]);
  });

  it('takes the dragover default, without which the browser would never deliver the drop', () => {
    render(
      <Dropzone data-testid='zone' onFilesSelected={vi.fn()}>
        {Prompt}
      </Dropzone>,
    );
    expect(fireEvent.dragOver(screen.getByTestId('zone'))).toBe(false);
  });

  it('marks itself while a file is over it, and clears the mark when the file leaves', () => {
    render(
      <Dropzone data-testid='zone' onFilesSelected={vi.fn()}>
        {Prompt}
      </Dropzone>,
    );
    const zone = screen.getByTestId('zone');

    fireEvent.dragEnter(zone);
    expect(zone).toHaveClass('border-primary');

    fireEvent.dragLeave(zone);
    expect(zone).not.toHaveClass('border-primary');
  });

  it('clears its mark once the drop lands, so the surface does not stay lit', () => {
    render(
      <Dropzone data-testid='zone' onFilesSelected={vi.fn()}>
        {Prompt}
      </Dropzone>,
    );
    const zone = screen.getByTestId('zone');

    fireEvent.dragEnter(zone);
    fireEvent.drop(zone, { dataTransfer: { files: [] } });

    expect(zone).not.toHaveClass('border-primary');
  });

  it('refuses both paths while it is disabled', () => {
    render(
      <Dropzone data-testid='zone' isDisabled onFilesSelected={vi.fn()}>
        {Prompt}
      </Dropzone>,
    );
    expect(screen.getByLabelText(Prompt)).toBeDisabled();
    expect(screen.getByTestId('zone')).toHaveClass('pointer-events-none', 'opacity-60');
  });

  it('filters the browse dialog to the types it is given', () => {
    render(
      <Dropzone accept='application/pdf' onFilesSelected={vi.fn()}>
        {Prompt}
      </Dropzone>,
    );
    expect(screen.getByLabelText(Prompt)).toHaveAttribute('accept', 'application/pdf');
  });

  it('merges the class it is given onto the surface, so the caller wins the conflict', () => {
    render(
      <Dropzone className='min-h-64' data-testid='zone' onFilesSelected={vi.fn()}>
        {Prompt}
      </Dropzone>,
    );
    expect(screen.getByTestId('zone')).toHaveClass('min-h-64', 'border-dashed');
  });
});
