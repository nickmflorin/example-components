import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import {
  Card,
  CardAction,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '../../../../src/shadcn/card';

describe('Card', () => {
  it('renders children', () => {
    render(<Card>Card body</Card>);
    expect(screen.getByText('Card body')).toBeInTheDocument();
  });

  it('applies additional className', () => {
    render(
      <Card className='extra-class' data-testid='root'>
        body
      </Card>,
    );
    expect(screen.getByTestId('root')).toHaveClass('extra-class');
  });

  it('has data-slot="card"', () => {
    render(<Card data-testid='root'>body</Card>);
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card');
  });
});

describe('CardHeader', () => {
  it('renders children', () => {
    render(<CardHeader>Header content</CardHeader>);
    expect(screen.getByText('Header content')).toBeInTheDocument();
  });

  it('applies additional className', () => {
    render(
      <CardHeader className='header-class' data-testid='root'>
        h
      </CardHeader>,
    );
    expect(screen.getByTestId('root')).toHaveClass('header-class');
  });

  it('has data-slot="card-header"', () => {
    render(<CardHeader data-testid='root'>h</CardHeader>);
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card-header');
  });
});

describe('CardTitle', () => {
  it('renders children', () => {
    render(<CardTitle>My Title</CardTitle>);
    expect(screen.getByText('My Title')).toBeInTheDocument();
  });

  it('applies additional className', () => {
    render(
      <CardTitle className='title-class' data-testid='root'>
        t
      </CardTitle>,
    );
    expect(screen.getByTestId('root')).toHaveClass('title-class');
  });

  it('has data-slot="card-title"', () => {
    render(<CardTitle data-testid='root'>t</CardTitle>);
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card-title');
  });
});

describe('CardDescription', () => {
  it('renders children', () => {
    render(<CardDescription>Some description</CardDescription>);
    expect(screen.getByText('Some description')).toBeInTheDocument();
  });

  it('applies additional className', () => {
    render(
      <CardDescription className='desc-class' data-testid='root'>
        d
      </CardDescription>,
    );
    expect(screen.getByTestId('root')).toHaveClass('desc-class');
  });

  it('has data-slot="card-description"', () => {
    render(<CardDescription data-testid='root'>d</CardDescription>);
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card-description');
  });
});

describe('CardAction', () => {
  it('renders children', () => {
    render(<CardAction>Action</CardAction>);
    expect(screen.getByText('Action')).toBeInTheDocument();
  });

  it('applies additional className', () => {
    render(
      <CardAction className='action-class' data-testid='root'>
        a
      </CardAction>,
    );
    expect(screen.getByTestId('root')).toHaveClass('action-class');
  });

  it('has data-slot="card-action"', () => {
    render(<CardAction data-testid='root'>a</CardAction>);
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card-action');
  });
});

describe('CardContent', () => {
  it('renders children', () => {
    render(<CardContent>Content text</CardContent>);
    expect(screen.getByText('Content text')).toBeInTheDocument();
  });

  it('applies additional className', () => {
    render(
      <CardContent className='content-class' data-testid='root'>
        c
      </CardContent>,
    );
    expect(screen.getByTestId('root')).toHaveClass('content-class');
  });

  it('has data-slot="card-content"', () => {
    render(<CardContent data-testid='root'>c</CardContent>);
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card-content');
  });
});

describe('CardFooter', () => {
  it('renders children', () => {
    render(<CardFooter>Footer text</CardFooter>);
    expect(screen.getByText('Footer text')).toBeInTheDocument();
  });

  it('applies additional className', () => {
    render(
      <CardFooter className='footer-class' data-testid='root'>
        f
      </CardFooter>,
    );
    expect(screen.getByTestId('root')).toHaveClass('footer-class');
  });

  it('has data-slot="card-footer"', () => {
    render(<CardFooter data-testid='root'>f</CardFooter>);
    expect(screen.getByTestId('root')).toHaveAttribute('data-slot', 'card-footer');
  });
});

describe('card composition', () => {
  it('renders a full card structure', () => {
    render(
      <Card>
        <CardHeader>
          <CardTitle>Title</CardTitle>
          <CardDescription>Description</CardDescription>
        </CardHeader>
        <CardContent>Content</CardContent>
        <CardFooter>Footer</CardFooter>
      </Card>,
    );
    expect(screen.getByText('Title')).toBeInTheDocument();
    expect(screen.getByText('Description')).toBeInTheDocument();
    expect(screen.getByText('Content')).toBeInTheDocument();
    expect(screen.getByText('Footer')).toBeInTheDocument();
  });
});
