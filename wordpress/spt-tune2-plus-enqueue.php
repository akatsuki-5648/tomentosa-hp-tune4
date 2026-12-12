<?php
// 元のsite/tuneの後に読む追加層。所有するTUNE４固定頁・記事が対象。
if (!defined('ABSPATH')) { exit; }
add_action('spt_tune2_after_enqueue', function ($version) {
    wp_enqueue_style('spt-tune2-plus', home_url('/assets/css/tune2-plus.css'), array('spt-tune2-tune'), $version);
    wp_enqueue_script('spt-tune2-plus', home_url('/assets/js/tune2-plus.js'), array('spt-tune2-tune'), $version, true);
    wp_enqueue_style('spt-tune2-visual', home_url('/assets/css/tune2-visual.css'), array('spt-tune2-plus'), $version);
    wp_enqueue_script('spt-tune2-visual', home_url('/assets/js/tune2-visual.js'), array('spt-tune2-plus'), $version, true);
}, 20);
// BEGIN SPT_BLENDER_LOGO_STORY
add_action('spt_tune2_after_enqueue', function ($version) {
    wp_enqueue_style('spt-blender-logo-story', home_url('/assets/css/tune4-header-story.css'), array('spt-tune2-visual'), 'c049043ab08b');
    wp_enqueue_script('spt-blender-logo-story', home_url('/assets/js/tune4-header-story.js'), array('spt-tune2-visual'), '9039e3a62f94', true);
}, 30);
// END SPT_BLENDER_LOGO_STORY

// BEGIN SPT_TUNE4_REALFLOWER_ICON
// Only the pages that invoke the TUNE4 enqueue action receive this icon filter.
add_action('spt_tune2_after_enqueue', function ($version) {
    add_filter('get_site_icon_url', function ($url, $size, $blog_id) {
        $sizes = array(16, 32, 48, 64, 180, 192, 512);
        $chosen = 512;
        foreach ($sizes as $candidate) { if ((int) $size <= $candidate) { $chosen = $candidate; break; } }
        return home_url('/assets/brand/header100/tune4-flower06-icon-' . $chosen . '-v21.png');
    }, 10, 3);
}, 5);
// END SPT_TUNE4_REALFLOWER_ICON
