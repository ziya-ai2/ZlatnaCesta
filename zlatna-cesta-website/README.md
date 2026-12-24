# Zlatna Cesta website and admin panel

Needs PHP 8.1 or newer. No database.

## Install
1. Upload everything inside this folder to the web root of the domain (often `public_html`). Include the hidden `.htaccess` files.
2. Make sure PHP can write to `data` and `uploads`.
3. Turn on HTTPS for the domain before you sign in.
4. Open `https://your-domain/admin.php`, enter the code from `setup-code.php` and choose a password.
5. Delete `setup-code.php`.

## Nginx
`.htaccess` files only work on Apache and LiteSpeed. On Nginx, add this to the server block, above the PHP location:

    index index.php;
    location ^~ /data/ { deny all; }
    location ~ ^/uploads/.*\.php$ { deny all; }

## Forgotten password
Delete `data/config.php`, put `setup-code.php` back with a new code of 12 or more characters, and open `admin.php` again.

## Backup and updates
Back up `data` and `uploads`: they hold the content, earlier versions and images. When you install a newer copy of the site, leave both folders as they are.

## Files
- `index.php` public page, `site.html` its design
- `admin.php`, `admin.html` admin panel, `api.php` its API
- `lib.php` storage and validation, `content.default.json` starting content
