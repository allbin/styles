export type SupportedLocale = 'sv' | 'en';
export const locales: Record<SupportedLocale, Record<string, string>> = {
  sv: {
    // Toast messages
    'toast.close': 'Stäng meddelande',

    // Spinner messages
    'spinner.loading': 'Laddar',

    // Input messages
    'input.required_field_hint': '(obligatoriskt fält)',

    // Dropdown messages
    'dropdown.show_all': 'Visa alla',
    'dropdown.selected_count': '{count} valda',
    'dropdown.clear': 'Rensa val',
    'dropdown.no_options': 'Inga alternativ tillgängliga',

    // Autocomplete messages
    'autocomplete.results_count':
      '{count, plural, =0 {Inga resultat hittades} one {Ett resultat hittades} other {{count} resultat hittades}}',
    'autocomplete.no_results': 'Inga resultat hittades',
    'autocomplete.truncated_results':
      'Visar {count} av {total} träffar, förfina sökningen för att hitta fler.',
    'autocomplete.clear': 'Rensa val',

    // SearchInput messages
    'search_input.label': 'Sök',
    'search_input.placeholder': 'Sök...',
    'search_input.clear': 'Rensa sökning',

    // Carousel messages
    'carousel.previous': 'Föregående bild',
    'carousel.next': 'Nästa bild',
    'carousel.go_to': 'Gå till bild {number}',
    'carousel.slide_label': 'Bild {number} av {total}',

    // InfoTooltip messages
    'info_tooltip.label': 'Mer information',

    // LinearProgress messages
    'linear_progress.loading': 'Laddar',

    // Slider messages
    'slider.minimum': 'Minimum',
    'slider.maximum': 'Maximum',
    'slider.value_of_total': 'Värde {index} av {total}',

    // PositionPad messages
    'position_pad.top_left': 'Uppe till vänster',
    'position_pad.top': 'Uppe',
    'position_pad.top_right': 'Uppe till höger',
    'position_pad.left': 'Vänster',
    'position_pad.center': 'Mitten',
    'position_pad.right': 'Höger',
    'position_pad.bottom_left': 'Nere till vänster',
    'position_pad.bottom': 'Nere',
    'position_pad.bottom_right': 'Nere till höger',

    // AppLauncher messages
    'app_launcher.label': 'Appar',
    'app_launcher.loading': 'Hämtar appar',
    'app_launcher.current': 'Du är här',
    'app_launcher.no_access': 'Ingen åtkomst',
    'app_launcher.error': 'Apparna kunde inte hämtas.',
    'app_launcher.retry': 'Försök igen',

    // TopBar messages
    'topbar.profile': 'Profil',
  },
  en: {
    // Toast messages
    'toast.close': 'Close message',

    // Spinner messages
    'spinner.loading': 'Loading',

    // Input messages
    'input.required_field_hint': '(required field)',

    // Dropdown messages
    'dropdown.show_all': 'Show all',
    'dropdown.selected_count': '{count} selected',
    'dropdown.clear': 'Clear selection',
    'dropdown.no_options': 'No options available',

    // Autocomplete messages
    'autocomplete.results_count':
      '{count, plural, =0 {No results found} one {One result found} other {{count} results found}}',
    'autocomplete.no_results': 'No results found',
    'autocomplete.truncated_results':
      'Showing {count} of {total} matches, refine your search to find more.',
    'autocomplete.clear': 'Clear selection',

    // SearchInput messages
    'search_input.label': 'Search',
    'search_input.placeholder': 'Search...',
    'search_input.clear': 'Clear search',

    // Carousel messages
    'carousel.previous': 'Previous slide',
    'carousel.next': 'Next slide',
    'carousel.go_to': 'Go to slide {number}',
    'carousel.slide_label': 'Slide {number} of {total}',

    // InfoTooltip messages
    'info_tooltip.label': 'More information',

    // LinearProgress messages
    'linear_progress.loading': 'Loading',

    // Slider messages
    'slider.minimum': 'Minimum',
    'slider.maximum': 'Maximum',
    'slider.value_of_total': 'Value {index} of {total}',

    // PositionPad messages
    'position_pad.top_left': 'Top left',
    'position_pad.top': 'Top',
    'position_pad.top_right': 'Top right',
    'position_pad.left': 'Left',
    'position_pad.center': 'Center',
    'position_pad.right': 'Right',
    'position_pad.bottom_left': 'Bottom left',
    'position_pad.bottom': 'Bottom',
    'position_pad.bottom_right': 'Bottom right',

    // AppLauncher messages
    'app_launcher.label': 'Apps',
    'app_launcher.loading': 'Loading apps',
    'app_launcher.current': 'You are here',
    'app_launcher.no_access': 'No access',
    'app_launcher.error': 'The apps could not be loaded.',
    'app_launcher.retry': 'Try again',

    // TopBar messages
    'topbar.profile': 'Profile',
  },
} as const;
