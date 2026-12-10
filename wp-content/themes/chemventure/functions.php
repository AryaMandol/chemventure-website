<?php
/**
 * ChemVenture Green Paints theme bootstrap.
 *
 * @package ChemVenture
 */

if ( ! defined( 'ABSPATH' ) ) {
    exit;
}

define( 'CHEMVENTURE_THEME_VERSION', '1.0.0-rc.1' );
define( 'CHEMVENTURE_THEME_DIR', get_template_directory() );
define( 'CHEMVENTURE_THEME_URI', get_template_directory_uri() );

require_once CHEMVENTURE_THEME_DIR . '/inc/setup.php';
require_once CHEMVENTURE_THEME_DIR . '/inc/enqueue.php';
require_once CHEMVENTURE_THEME_DIR . '/inc/helpers.php';
require_once CHEMVENTURE_THEME_DIR . '/inc/customizer.php';
require_once CHEMVENTURE_THEME_DIR . '/inc/leads.php';
require_once CHEMVENTURE_THEME_DIR . '/inc/tracking.php';
require_once CHEMVENTURE_THEME_DIR . '/inc/seo.php';
require_once CHEMVENTURE_THEME_DIR . '/inc/privacy.php';
require_once CHEMVENTURE_THEME_DIR . '/inc/legal-pages.php';
require_once CHEMVENTURE_THEME_DIR . '/inc/hardening.php';

require_once CHEMVENTURE_THEME_DIR . '/inc/release-readiness.php';
