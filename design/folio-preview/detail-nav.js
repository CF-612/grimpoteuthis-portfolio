// 同一份档案也供旧版使用，仅为新版来访者切换返回地址和相邻项目。
if (new URLSearchParams(location.search).get('from') === 'portfolio') {
  for (const link of document.querySelectorAll('a[href="../index.html"], a[href="../index.html#games"]')) {
    link.href = '../portfolio-prototype.html' + (link.hash ? '#archive' : '#hero');
    if (link.hash === '#archive') link.textContent = '返回游戏档案';
  }
  const pages = document.querySelectorAll('.adjacent a');
  for (const link of pages) link.search = '?from=portfolio';
  if (location.pathname.endsWith('/folder.html') && pages[0]) {
    pages[0].href = 'troy.html?from=portfolio';
    pages[0].innerHTML = '<small>上一份档案</small>TROY';
  }
  if (location.pathname.endsWith('/light.html') && pages[1]) {
    pages[1].href = 'don.html?from=portfolio';
    pages[1].innerHTML = '<small>下一份档案</small>和堂吉诃德一起攻克难关';
  }
}
