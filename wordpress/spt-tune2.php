<?php
/**
 * SANSEI Paulownia Tomentosa — Tune 2 / Cocoon integration.
 *
 * Install this file in the active Cocoon child theme.
 * Load it once from the existing functions.php.
 * This is prepared code: production WordPress execution is not yet verified.
 *
 * @version 2026.12.12.20
 */

if (!defined('ABSPATH')) {
    exit;
}

if (class_exists('SPT_Tune2_Cocoon_Integration', false)) {
    return;
}

final class SPT_Tune2_Cocoon_Integration
{
    /**
     * Only the singular page/post whose stored HTML contains the exact
     * "spt" class token. Ordinary content, archives, search and 404 stay excluded.
     */
    public static function is_target()
    {
        if (is_admin() || (!is_page() && !is_single())) {
            return false;
        }

        $page = get_queried_object();
        if (!($page instanceof WP_Post) || !in_array($page->post_type, array('page', 'post'), true)) {
            return false;
        }

        $content = (string) $page->post_content;
        if (class_exists('WP_HTML_Tag_Processor')) {
            $tags = new WP_HTML_Tag_Processor($content);
            return $tags->next_tag(array('class_name' => 'spt'));
        }

        // Fallback for older WP: ignore comments and raw script/style text.
        $content = (string) preg_replace('~<!--.*?-->~s', '', $content);
        $content = (string) preg_replace(
            '~<(script|style)\\b[^>]*>.*?</\\1\\s*>~is',
            '',
            $content
        );
        $count = preg_match_all(
            '~<[a-z][^>]*\\bclass\\s*=\\s*(["\\\'])(.*?)\\1~is',
            $content,
            $matches
        );
        if (!$count) {
            return false;
        }

        foreach ($matches[2] as $classes) {
            if (preg_match('~(?:^|\\s)spt(?:\\s|$)~', $classes)) {
                return true;
            }
        }
        return false;
    }

    public static function body_classes($classes)
    {
        if (self::is_target()) {
            $classes[] = 'spt-tune2-page';
        }
        return array_values(array_unique($classes));
    }

    /**
     * Preserve both existing layers. New Tune 2 layers can be appended through
     * spt_tune2_after_enqueue without changing other WordPress pages.
     */
    public static function enqueue()
    {
        if (!self::is_target()) {
            return;
        }

        $version = (string) apply_filters(
            'spt_tune2_asset_version',
            '2026.12.12.20'
        );

        $font_url = (string) apply_filters(
            'spt_tune2_font_url',
            'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,500;1,400;1,500&family=IBM+Plex+Mono:wght@400;500&family=Manrope:wght@500;600;700;800&family=Shippori+Mincho+B1:wght@500;600;700;800&family=Zen+Kaku+Gothic+New:wght@400;500;700&display=swap'
        );
        wp_enqueue_style(
            'spt-tune2-fonts',
            $font_url,
            array(),
            null
        );

        wp_enqueue_style(
            'spt-tune2-site',
            home_url('/assets/css/site.css'),
            array('spt-tune2-fonts'),
            $version
        );
        wp_enqueue_style(
            'spt-tune2-tune',
            home_url('/assets/css/tune.css'),
            array('spt-tune2-site'),
            $version
        );

        wp_enqueue_script(
            'spt-tune2-site',
            home_url('/assets/js/site.js'),
            array(),
            $version,
            true
        );
        wp_enqueue_script(
            'spt-tune2-tune',
            home_url('/assets/js/tune.js'),
            array('spt-tune2-site'),
            $version,
            true
        );

        $wrapper_file = __DIR__ . '/spt-tune2-cocoon.css';
        $wrapper_version = is_file($wrapper_file)
            ? (string) filemtime($wrapper_file)
            : $version;

        wp_enqueue_style(
            'spt-tune2-cocoon',
            get_stylesheet_directory_uri() . '/spt-tune2-cocoon.css',
            array('spt-tune2-tune'),
            $wrapper_version
        );

        /**
         * Fires only on qualified TUNE4 singular page/post, after the four
         * original site/tune assets have been enqueued.
         *
         * Example additional layer dependencies:
         * CSS: array('spt-tune2-tune')
         * JS:  array('spt-tune2-tune')
         */
        do_action('spt_tune2_after_enqueue', $version);
    }

    /**
     * [spt_tune2_news]
     *
     * Uses this WordPress site's newest three public, unprotected posts.
     * No category, domain, legacy migration, or publication status is guessed.
     * Explicit post IDs avoid changing the global post used by the main page.
     */
    public static function news_shortcode($atts = array(), $content = null, $tag = '')
    {
        if (!self::is_target()) {
            return '';
        }

        $query = new WP_Query(array(
            'post_type'           => 'post',
            'post_status'         => 'publish',
            'has_password'        => false,
            'posts_per_page'      => 3,
            'ignore_sticky_posts' => true,
            'no_found_rows'       => true,
            'orderby'            => array('date' => 'DESC', 'ID' => 'DESC'),
        ));

        if (!$query->have_posts()) {
            return '<p class="spt2-news-empty">お知らせはまだ登録されていません。</p>';
        }

        $items = array();
        foreach ($query->posts as $post) {
            if (!($post instanceof WP_Post)) {
                continue;
            }

            $post_id = (int) $post->ID;
            $url = get_permalink($post_id);
            if (!$url) {
                continue;
            }

            $title = trim((string) get_the_title($post_id));
            if ($title === '') {
                $title = 'タイトル未設定';
            }

            $date_label = get_the_date('Y.m.d', $post_id);
            $date_machine = get_the_date(DATE_W3C, $post_id);
            $thumbnail = get_the_post_thumbnail(
                $post_id,
                'medium_large',
                array(
                    'class'    => 'spt2-news-image',
                    'loading'  => 'lazy',
                    'decoding' => 'async',
                    'alt'      => '',
                )
            );

            if ($thumbnail !== '') {
                $picture = '<span class="nc-ph">' .
                    wp_kses_post($thumbnail) .
                    '</span>';
            } else {
                $picture = '<span class="nc-ph nc-ph--none">' .
                    '<span>画像未登録</span></span>';
            }

            $items[] =
                '<li style="--i:' . (int) count($items) . '"><a class="nc" href="' . esc_url($url) . '">' .
                $picture .
                '<span class="nc-meta"><time datetime="' .
                esc_attr($date_machine) . '">' . esc_html($date_label) .
                '</time></span>' .
                '<b class="nc-t">' . esc_html($title) . '</b>' .
                '</a></li>';
        }

        if (!$items) {
            return '<p class="spt2-news-empty">お知らせのリンクを表示できませんでした。</p>';
        }

        return '<ul class="news-cards spt2-wp-news" aria-label="新着のお知らせ">' .
            implode('', $items) .
            '</ul>';
    }
}

add_filter(
    'body_class',
    array('SPT_Tune2_Cocoon_Integration', 'body_classes')
);
add_action(
    'wp_enqueue_scripts',
    array('SPT_Tune2_Cocoon_Integration', 'enqueue'),
    20
);
add_shortcode(
    'spt_tune2_news',
    array('SPT_Tune2_Cocoon_Integration', 'news_shortcode')
);
