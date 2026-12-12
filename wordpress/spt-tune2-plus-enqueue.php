<?php
// 元のsite/tuneの後に読む追加層。チューン2対象トップだけ。
if (!defined('ABSPATH')) { exit; }
add_action('spt_tune2_after_enqueue', function ($version) {
    wp_enqueue_style('spt-tune2-plus', home_url('/assets/css/tune2-plus.css'), array('spt-tune2-tune'), $version);
    wp_enqueue_script('spt-tune2-plus', home_url('/assets/js/tune2-plus.js'), array('spt-tune2-tune'), $version, true);
    wp_enqueue_style('spt-tune2-visual', home_url('/assets/css/tune2-visual.css'), array('spt-tune2-plus'), $version);
    wp_enqueue_script('spt-tune2-visual', home_url('/assets/js/tune2-visual.js'), array('spt-tune2-plus'), $version, true);
}, 20);
// BEGIN SPT_BLENDER_LOGO_STORY
add_action('spt_tune2_after_enqueue', function ($version) {
    wp_enqueue_style('spt-blender-logo-story', home_url('/assets/css/tune4-header-story.css'), array('spt-tune2-visual'), '273a31482a34');
    wp_enqueue_script('spt-blender-logo-story', home_url('/assets/js/tune4-header-story.js'), array('spt-tune2-visual'), '484e26861724', true);
}, 30);
// END SPT_BLENDER_LOGO_STORY
