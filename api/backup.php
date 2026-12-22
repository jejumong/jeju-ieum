<?php
/* ============================================================
   제주이음 API · 백업 내려받기 (관리자 콘솔 '백업')
   - ji_ 로 시작하는 표(회원·글·댓글·쪽지 등)와 uploads 사진을 ZIP 하나로 흘려보냄 (서버에 파일을 남기지 않음)
   - 로그인 토큰·비밀번호 재설정 링크·로그인 실패 기록은 넣지 않음
   ============================================================ */
if (!defined('JI_API')) { http_response_code(403); exit; }

const BK_SKIP = ['ji_sessions', 'ji_resets', 'ji_login_fails'];

function bk_tables() {
  $t = [];
  foreach (db()->query("SHOW TABLES LIKE 'ji\\_%'")->fetchAll(PDO::FETCH_COLUMN) as $n) if (preg_match('/^ji_[a-z_]+$/', $n) && !in_array($n, BK_SKIP, true)) $t[] = $n;
  return $t;
}
function bk_photos() {
  $o = [];
  foreach (glob(upload_dir() . '/[0-9][0-9][0-9][0-9][0-9][0-9]', GLOB_ONLYDIR) ?: [] as $d)
    foreach (scandir($d) ?: [] as $f) if (preg_match('/^[0-9a-f-]{36}\.(jpg|png|webp)$/', $f)) $o[basename($d) . '/' . $f] = $d . '/' . $f;
  return $o;
}
/* DB → gz 로 눌러 담은 SQL 파일. 넣을 때 지금 있는 표를 지우지 않음(없어진 줄은 되살리고 같은 줄은 백업 때 내용으로) */
function bk_sql($path) {
  $pdo = db(); $z = gzopen($path, 'wb6'); if (!$z) throw new Exception('backup temp open fail');
  $w = function ($s) use ($z) { if (gzwrite($z, $s) !== strlen($s)) throw new Exception('backup temp write fail'); };
  $w("-- 제주이음 백업 " . now() . "\nSET NAMES utf8mb4;\nSET time_zone = '+09:00';\nSET sql_mode = 'NO_AUTO_VALUE_ON_ZERO';\n\n");
  $tabs = bk_tables(); $n = [];
  $pdo->exec('SET TRANSACTION ISOLATION LEVEL REPEATABLE READ'); $pdo->exec('START TRANSACTION WITH CONSISTENT SNAPSHOT');   // 모든 표를 같은 순간 기준으로
  foreach ($tabs as $t) {
    $c = $pdo->query("SHOW CREATE TABLE `$t`")->fetch(PDO::FETCH_NUM)[1];
    $w(preg_replace('/^CREATE TABLE /', 'CREATE TABLE IF NOT EXISTS ', $c) . ";\n");
    $n[$t] = 0; $buf = ''; $head = '';
    $pdo->setAttribute(PDO::MYSQL_ATTR_USE_BUFFERED_QUERY, false);   // 방문 기록처럼 큰 표도 메모리를 적게 씀
    $s = $pdo->query("SELECT * FROM `$t`");
    while ($r = $s->fetch(PDO::FETCH_ASSOC)) {
      if ($head === '') $head = "REPLACE INTO `$t` (`" . implode('`,`', array_keys($r)) . "`) VALUES\n";
      $v = '(' . implode(',', array_map(function ($x) use ($pdo) { return $x === null ? 'NULL' : (is_int($x) || is_float($x) ? (string)$x : $pdo->quote((string)$x)); }, $r)) . ')';
      $buf .= ($buf === '' ? $head : ",\n") . $v; $n[$t]++;
      if (strlen($buf) > 400000) { $w($buf . ";\n"); $buf = ''; }
    }
    $s->closeCursor(); $pdo->setAttribute(PDO::MYSQL_ATTR_USE_BUFFERED_QUERY, true);
    $w(($buf !== '' ? $buf . ";\n" : '') . "\n");
  }
  $pdo->exec('COMMIT');
  if (!gzclose($z)) throw new Exception('backup temp close fail');
  return $n;
}
/* 압축 없이 묶기만 하는 ZIP (사진·gz 는 이미 눌러져 있음) — 서버에 ZIP 확장이 없어도 됨 */
function bk_zip($files, $name) {   // files: [이름, 'f'|'s', 경로|내용]
  $list = []; $total = 22; $d = getdate(); $dt = (($d['year'] - 1980) << 25) | ($d['mon'] << 21) | ($d['mday'] << 16) | ($d['hours'] << 11) | ($d['minutes'] << 5) | ($d['seconds'] >> 1);
  foreach ($files as $f) {
    $sz = $f[1] === 's' ? strlen($f[2]) : @filesize($f[2]); if ($sz === false) continue;
    $list[] = [$f[0], $f[1], $f[2], $sz]; $total += 30 + 46 + 2 * strlen($f[0]) + $sz;
  }
  if (count($list) > 65000 || $total > 4000000000) fail('자료가 너무 커서 한 번에 받을 수 없어요. 카페24 백업을 이용해 주세요.');
  while (ob_get_level()) ob_end_clean();
  header('Content-Type: application/zip'); header('Cache-Control: no-store'); header('Content-Disposition: attachment; filename="' . $name . '"'); header('Content-Length: ' . $total);
  $pos = 0; $cd = '';
  foreach ($list as $f) {
    $crc = hexdec($f[1] === 's' ? hash('crc32b', $f[2]) : hash_file('crc32b', $f[2]));
    $m = pack('vvvVVVVvv', 20, 0x800, 0, $dt, $crc, $f[3], $f[3], strlen($f[0]), 0);
    echo "PK\x03\x04", $m, $f[0];
    if ($f[1] === 's') echo $f[2]; else readfile($f[2]);
    flush();
    $cd .= "PK\x01\x02" . pack('v', 20) . $m . pack('vvvVV', 0, 0, 0, 0, $pos) . $f[0];
    $pos += 30 + strlen($f[0]) + $f[3];
  }
  echo $cd, "PK\x05\x06", pack('vvvvVVv', 0, 0, count($list), count($list), strlen($cd), $pos, 0);
}
function backup_info() {
  $ph = bk_photos(); $b = 0; foreach ($ph as $p) $b += (int)@filesize($p);
  $c = function ($t, $w = '') { return (int)one("SELECT COUNT(*) n FROM $t $w")['n']; };
  return ['last' => setting('backup_last', null), 'users' => $c('ji_users'), 'posts' => $c('ji_posts'), 'comments' => $c('ji_comments', 'WHERE deleted = 0'), 'messages' => $c('ji_messages'),
    'photos' => count($ph), 'photo_bytes' => $b];
}
function backup_download() {
  @set_time_limit(0);
  $tmp = tempnam(sys_get_temp_dir(), 'jib'); if (!$tmp) fail('임시 파일을 만들지 못했어요', 500);
  register_shutdown_function(function () use ($tmp) { @unlink($tmp); });
  $n = bk_sql($tmp); $ph = bk_photos(); $day = date('Y-m-d');
  $txt = "\xEF\xBB\xBF" . implode("\r\n", ['제주이음 백업 (' . now() . ')', '',
    '· database.sql.gz : 회원 ' . ($n['ji_users'] ?? 0) . '명, 글 ' . ($n['ji_posts'] ?? 0) . '개, 댓글 ' . ($n['ji_comments'] ?? 0) . '개, 쪽지·알림·문의·방문 기록·설정',
    '· uploads 폴더 : 올린 사진 ' . count($ph) . '장', '',
    '이 파일에는 회원 이메일과 쪽지가 들어 있어요. 다른 사람에게 보내거나 GitHub·공유 폴더에 올리지 마세요.', '',
    '되살리는 방법', '1) 카페24 phpMyAdmin 에서 DB를 고르고 [가져오기]로 database.sql.gz 를 넣습니다.',
    '   지금 있는 자료를 통째로 지우지는 않지만, 같은 글·회원은 백업했을 때 내용으로 바뀝니다. 필요할 때만 하세요.',
    '2) FTP 로 uploads 폴더 안의 폴더들을 서버의 www/jeju/uploads 에 올립니다.', '']);
  $files = [['읽어보기.txt', 's', $txt], ['database.sql.gz', 'f', $tmp]];
  foreach ($ph as $k => $p) $files[] = ['uploads/' . $k, 'f', $p];
  clearstatcache();
  bk_zip($files, 'jejuieum-backup-' . $day . '.zip');
  exit;
}
