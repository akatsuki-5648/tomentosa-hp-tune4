<?php
// TUNE４: append only to the already-qualified Cocoon static front page.
if (!defined('ABSPATH')) { exit; }
add_filter('body_class', function ($classes) {
    if (class_exists('SPT_Tune2_Cocoon_Integration') && SPT_Tune2_Cocoon_Integration::is_target()) { $classes[] = 't4-refined'; }
    return array_values(array_unique($classes));
});
add_action('spt_tune2_after_enqueue', function ($version) {
    wp_enqueue_style('spt-tune4-layout', home_url('/assets/css/tune4-layout.css'), array('spt-blender-logo-story'), '96603643d591-42234e1968c5');
    wp_enqueue_script('spt-tune4-layout', home_url('/assets/js/tune4-layout.js'), array('spt-tune2-visual'), '96603643d591-42234e1968c5', true);
}, 25);
