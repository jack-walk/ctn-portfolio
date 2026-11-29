import { describe, it, expect } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/svelte';
import ClipsScaffold from '$lib/components/Portfolio/ClipsScaffold.svelte';
import Profile from '$lib/components/Portfolio/Profile.svelte';
import ProfilePanelsScaffold from '$lib/components/Portfolio/ProfilePanelsScaffold.svelte';

describe('Profile', () => {
  it('renders the name as a heading', () => {
    render(Profile, { props: { name: 'Max Eastman' } });
    expect(screen.getByRole('heading', { name: 'Max Eastman' })).toBeTruthy();
  });

  it('renders the tagline when provided', () => {
    render(Profile, {
      props: { name: 'Max Eastman', tagline: 'Editor of The Masses' },
    });
    expect(screen.getByText('Editor of The Masses')).toBeTruthy();
  });

  it('does not render a tagline element when omitted', () => {
    const { container } = render(Profile, { props: { name: 'Max Eastman' } });
    expect(container.querySelector('.tagline')).toBeNull();
  });

  it('renders an email link when provided', () => {
    render(Profile, {
      props: { name: 'Max Eastman', email: 'max@example.com' },
    });
    const link = screen.getByRole('link', { name: /email/i });
    expect(link.getAttribute('href')).toBe('mailto:max@example.com');
  });

  it('renders a GitHub link when provided', () => {
    render(Profile, {
      props: { name: 'Max Eastman', github: 'maxeastman' },
    });
    const link = screen.getByRole('link', { name: /github/i });
    expect(link.getAttribute('href')).toBe('https://github.com/maxeastman');
  });

  it('renders a LinkedIn link when provided', () => {
    render(Profile, {
      props: { name: 'Max Eastman', linkedin: 'maxeastman' },
    });
    const link = screen.getByRole('link', { name: /linkedin/i });
    expect(link.getAttribute('href')).toBe(
      'https://linkedin.com/in/maxeastman'
    );
  });

  it('renders a Bluesky link when provided', () => {
    render(Profile, {
      props: {
        name: 'Max Eastman',
        bluesky: 'https://bsky.app/profile/maxeastman.bsky.social',
      },
    });
    const link = screen.getByRole('link', { name: /bluesky/i });
    expect(link.getAttribute('href')).toBe(
      'https://bsky.app/profile/maxeastman.bsky.social'
    );
  });

  it('does not render contact links when none are provided', () => {
    const { container } = render(Profile, { props: { name: 'Max Eastman' } });
    expect(container.querySelectorAll('.contact li')).toHaveLength(0);
  });

  it('can hide contact links even when contact props are provided', () => {
    const { container } = render(Profile, {
      props: {
        name: 'Max Eastman',
        email: 'max@example.com',
        showContacts: false,
      },
    });

    expect(container.querySelector('.contact')).toBeNull();
  });

  it('renders a photo with the name as default alt text', () => {
    render(Profile, {
      props: { name: 'Max Eastman', photo: '/photos/max.jpg' },
    });
    expect(screen.getByAltText('Max Eastman')).toBeTruthy();
  });

  it('renders a photo with explicit alt text when provided', () => {
    render(Profile, {
      props: {
        name: 'Max Eastman',
        photo: '/photos/max.jpg',
        photoAlt: 'Max Eastman in 1915',
      },
    });
    expect(screen.getByAltText('Max Eastman in 1915')).toBeTruthy();
  });

  it('keeps external photo URLs unchanged', () => {
    render(Profile, {
      props: {
        name: 'Max Eastman',
        photo: 'https://example.com/max.jpg',
        photoAlt: 'External photo',
      },
    });
    const img = screen.getByAltText('External photo');
    expect(img.getAttribute('src')).toBe('https://example.com/max.jpg');
  });

  it('renders bio paragraphs', () => {
    render(Profile, {
      props: {
        name: 'Max Eastman',
        bio: 'Currently editing The Masses.\n\nNext, translating Trotsky.',
      },
    });
    expect(screen.getByText('Currently editing The Masses.')).toBeTruthy();
    expect(screen.getByText('Next, translating Trotsky.')).toBeTruthy();
  });

  it('does not render the bio section when bio is omitted', () => {
    const { container } = render(Profile, { props: { name: 'Max Eastman' } });
    expect(container.querySelector('.now-next')).toBeNull();
  });
});

const SAMPLE_PANELS = [
  { id: 'resume', title: 'Résumé', placeholder: 'Work experience here.' },
  { id: 'skills', title: 'Skills', placeholder: 'Skills here.' },
  { id: 'awards', title: 'Awards', placeholder: 'Awards here.' },
];

const SAMPLE_CONTENT_PANELS = [
  {
    id: 'resume',
    title: 'Résumé',
    content: [
      {
        heading: 'Professional Experience',
        items: [
          {
            label: 'Newsroom Role',
            meta: 'Dates | Location',
          },
        ],
      },
    ],
  },
];

describe('ProfilePanelsScaffold', () => {
  it('renders a button for each panel', () => {
    render(ProfilePanelsScaffold, { props: { panels: SAMPLE_PANELS } });
    expect(screen.getByRole('button', { name: /résumé/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /skills/i })).toBeTruthy();
    expect(screen.getByRole('button', { name: /awards/i })).toBeTruthy();
  });

  it('renders no content panels on initial load', () => {
    const { container } = render(ProfilePanelsScaffold, {
      props: { panels: SAMPLE_PANELS },
    });
    expect(container.querySelectorAll('.panel-content')).toHaveLength(0);
  });

  it('expands a panel when its button is clicked', async () => {
    render(ProfilePanelsScaffold, { props: { panels: SAMPLE_PANELS } });
    const btn = screen.getByRole('button', { name: /résumé/i });
    await fireEvent.click(btn);
    expect(screen.getByText('Work experience here.')).toBeTruthy();
  });

  it('collapses an open panel when its button is clicked again', async () => {
    const { container } = render(ProfilePanelsScaffold, {
      props: { panels: SAMPLE_PANELS },
    });
    const btn = screen.getByRole('button', { name: /résumé/i });
    await fireEvent.click(btn);
    await fireEvent.click(btn);
    expect(container.querySelectorAll('.panel-content')).toHaveLength(0);
  });

  it('only one panel is open at a time', async () => {
    const { container } = render(ProfilePanelsScaffold, {
      props: { panels: SAMPLE_PANELS },
    });
    await fireEvent.click(screen.getByRole('button', { name: /résumé/i }));
    await fireEvent.click(screen.getByRole('button', { name: /skills/i }));
    expect(container.querySelectorAll('.panel-content')).toHaveLength(1);
    expect(screen.getByText('Skills here.')).toBeTruthy();
  });

  it('renders nothing when panels is empty', () => {
    const { container } = render(ProfilePanelsScaffold, {
      props: { panels: [] },
    });
    expect(container.querySelectorAll('.panel-toggle')).toHaveLength(0);
  });

  it('renders structured panel content without injecting HTML strings', async () => {
    render(ProfilePanelsScaffold, { props: { panels: SAMPLE_CONTENT_PANELS } });
    await fireEvent.click(screen.getByRole('button', { name: /résumé/i }));
    expect(screen.getByText('Professional Experience')).toBeTruthy();
    expect(screen.getByText('Newsroom Role')).toBeTruthy();
    expect(screen.getByText('Dates | Location')).toBeTruthy();
  });
});

describe('ClipsScaffold', () => {
  it('renders spotlight card images when provided', () => {
    render(ClipsScaffold, {
      props: {
        spotlight: {
          label: 'Spotlight',
          items: [
            {
              headline: 'Mapped story',
              href: '#',
              outlet: 'Newsroom',
              date: 'Jan. 1, 2026',
              image: '/photos/storybook/data-dashboard.png',
              imageAlt: 'Sample dashboard graphic',
            },
          ],
        },
      },
    });

    const image = screen.getByAltText('Sample dashboard graphic');
    expect(image.getAttribute('src')).toContain(
      '/photos/storybook/data-dashboard.png'
    );
  });

  it('keeps a placeholder area for spotlight cards without images', () => {
    const { container } = render(ClipsScaffold, {
      props: {
        spotlight: {
          label: 'Spotlight',
          items: [
            {
              headline: 'Placeholder audio story',
              href: '#',
              outlet: 'Audio Files',
              date: 'Jan. 2, 2026',
            },
          ],
        },
      },
    });

    expect(container.querySelector('.card-media--placeholder')).toBeTruthy();
    expect(screen.getByText('Image placeholder')).toBeTruthy();
  });

  it('renders proud story cards from best clips with tags and no images', () => {
    const { container } = render(ClipsScaffold, {
      props: {
        bestClips: [
          {
            id: 'clip-1',
            url: 'https://example.com/story',
            title: 'A text-only proud story card',
            newsroom: 'Example News',
            date: 'March 1, 2026',
            tags: ['Data', 'Health'],
          },
          {
            id: 'clip-2',
            url: 'https://example.com/story-2',
            title: 'Another story',
            newsroom: 'Example News',
            date: 'March 2, 2026',
            tags: ['LGBTQ+'],
          },
          {
            id: 'clip-3',
            url: 'https://example.com/story-3',
            title: 'Third story',
            newsroom: 'Example News',
            date: 'March 3, 2026',
            tags: [],
          },
        ],
      },
    });

    const archiveCards = container.querySelectorAll('a.clip-card--text');
    expect(archiveCards).toHaveLength(3);
    const storyCard = Array.from(archiveCards).find((card) =>
      card.textContent.includes('A text-only proud story card')
    );
    expect(storyCard).toBeTruthy();
    expect(storyCard.textContent).toContain('Data');
    expect(container.querySelectorAll('.clip-card--text img')).toHaveLength(0);
  });
});
