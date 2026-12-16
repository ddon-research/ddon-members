/*  JavaScript Document common.js */
if(typeof(count)=="undefined"){var count=0;}
if(count==0){
	var event_cate = '『Re:ゼロから始める異世界生活』× ドラゴンズドグマ オンライン コラボレーション';
	var share_txt='『Re:ゼロから始める異世界生活』× ドラゴンズドグマ オンライン コラボレーション | 絶望に抗い、過酷な運命に立ち向かえ。';
	var hash_tag =' #リゼロ #rezero #DDON #PS3 #PS4';
	var lopt={};
	lopt.title=share_txt;
	lopt.url='https://members.dd-on.jp/info/special/re-zero_collabo/top.html';

	if(!isRetroBrowser){isRetroBrowser = (__ua.toUpperCase().indexOf('PLAYSTATION 4') != -1) ? 1 : 0;}

	var a ='';
  if(isNF){
    a += '<link rel="stylesheet" href="css/nf.css"/>';
    a += '<script type="text/javascript" src="js/nf.js"></script>';
  }
	else{
    a += '<link rel="stylesheet" href="css/style.css"/>';
    a += '<script type="text/javascript" src="js/index.js"></script>';
    a += '<script type="text/javascript" src="js/plugins.pack.js"></script>';
  }
  document.write(a);
	count=1;
}

trace = function(o){try{console.dir(o);}catch(e){}}
