<?php
/** Release configuration reminders (administrators only). */
if ( ! defined( 'ABSPATH' ) ) { exit; }
function chemventure_release_notices() {
    if ( ! current_user_can( 'manage_options' ) ) { return; }
    $issues = array();
    if ( ! chemventure_whatsapp_number() ) { $issues[] = 'Set the confirmed client WhatsApp number (or leave disabled).'; }
    if ( ! chemventure_privacy_policy_url() || ! chemventure_cookie_policy_url() ) { $issues[] = 'Review and publish both legal pages; assign Privacy Policy in Settings > Privacy.'; }
    if ( ! chemventure_privacy_contact_email() ) { $issues[] = 'Set the client privacy contact email.'; }
    if ( ! chemventure_mod( 'lead_recipient_email', '' ) ) { $issues[] = 'Set and test the client lead notification email.'; }
    foreach ( array( 'hero_image', 'about_image', 'quality_image', 'operations_image' ) as $setting ) {
        $url = chemventure_mod( $setting, '' );
        if ( ! $url || wp_parse_url( $url, PHP_URL_HOST ) !== wp_parse_url( home_url( '/' ), PHP_URL_HOST ) ) { $issues[] = 'Upload the approved homepage photographs to the site Media Library and select them in the Customizer.'; break; }
    }
    if ( ! $issues ) { return; }
    echo '<div class="notice notice-warning"><p><strong>Green Paints release checklist</strong></p><ul>';
    foreach ( $issues as $issue ) { echo '<li>' . esc_html( $issue ) . '</li>'; }
    echo '</ul><p><a href="' . esc_url( admin_url( 'customize.php' ) ) . '">Open website settings</a></p></div>';
}
add_action( 'admin_notices', 'chemventure_release_notices' );
