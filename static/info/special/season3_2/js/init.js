window.capcom = window.capcom || {};
window.capcom.define = {
	/* =========================================== */
	SITE_URL   : '/ddon-members/info/special/season3_2/top.html',
	SHARE_TEXT : '【2018年4月12日アップデート】剣と魔法の二重奏。新ジョブ魔法剣士（ハイセプター）！　',
	EVENT_CATE : 'シーズン3.2 プレビュー',
	HASH_TAG   : '#DDON #PS3 #PS4',
	DIRECTORY  : '/ddon-members/info/special/season3_2/',
	QUERY      : '?v=0301',
	/* =========================================== */
};

var UA=(function(){
	"use strict";
	var UA = function(){
		this.__host         = location.host;
		this.__href         = location.href;
		this.__ua           = navigator.userAgent;
		this.isLocal        = (this.__host == '');
		this.isDebug        = ((this.__host.indexOf('debug-') != -1) ? 1 : 0);
		this.isStage        = ((this.__host.indexOf('stage-') != -1) ? 1 : 0);
		this.isIE7          = (this.__ua.toUpperCase().indexOf('MSIE 7.') != -1) ? 1 : 0;
		this.isIE8          = (this.__ua.toUpperCase().indexOf('MSIE 8.') != -1) ? 1 : 0;
		this.isIE9          = (this.__ua.toUpperCase().indexOf('MSIE 9.') != -1) ? 1 : 0;
		this.isIE           = (navigator.userAgent.match(/MSIE 10/i) || navigator.userAgent.match(/Trident\/7\./) || navigator.userAgent.match(/Edge\/12\./))? 1 : 0;
		this.isiOS          = (this.__ua.indexOf('iPhone') != -1|| this.__ua.indexOf('iPad') != -1 || this.__ua.indexOf('iPod')  != -1) ? 1 : 0;
		this.isDroid        = (this.__ua.indexOf('Android') > 0);
		this.isLAUNCHER     = ((this.__ua.indexOf('LAUNCHER') != -1) ? 1 : 0);
		this.isINGAME       = ((this.__ua.indexOf('GAME') != -1) ? 1 : 0);
		this.isPS4Launcher  = ((this.__ua.indexOf('LAUNCHER-PS4') != -1) ? 1 : 0);
		this.isPS3Launcher  = ((this.__ua.indexOf('LAUNCHER-PS3') != -1) ? 1 : 0);
		this.isWinLauncher  = ((this.__ua.indexOf('LAUNCHER-WIN') != -1) ? 1 : 0);
		this.isPS4Game      = ((this.__ua.indexOf('GAME-PS4') != -1) ? 1 : 0);
		this.isPS3Game      = ((this.__ua.indexOf('GAME-PS3') != -1) ? 1 : 0);
		this.isWinGame      = ((this.__ua.indexOf('GAME-WIN') != -1) ? 1 : 0);
		this.isPS4NF        = (this.isPS4Launcher || this.isPS4Game);
		this.isPS3NF        = (this.isPS3Launcher || this.isPS3Game);
		this.isWinNF        = (this.isWinLauncher || this.isWinGame);
		this.isInGame       = (this.isPS4Game || this.isPS3Game || this.isWinGame);
		this.isLauncher     = (this.isPS4Launcher || this.isPS3Launcher || this.isWinLauncher);
		this.isHD           = ((this.__ua.indexOf('HD') != -1) ? 1 : 0);
		this.isSD           = ((this.__ua.indexOf('SD') != -1) ? 1 : 0);
		this.isPS3Browser   = (this.__ua.toUpperCase().indexOf('PLAYSTATION 3') != -1) ? 1 : 0;
		this.isPS4Browser   = (this.__ua.toUpperCase().indexOf('PLAYSTATION 4') != -1) ? 1 : 0;
		this.isPSVBrowser   = (this.__ua.toUpperCase().indexOf('PLAYSTATION VITA') != -1) ? 1 : 0;
		this.isSP           = (this.isiOS || this.isDroid);
		this.isNF           = (this.isLAUNCHER || this.isINGAME);
		this.isPC           = (!this.isSP && !this.isNF);
	};
	UA.prototype.init=function(){};
	return UA;
})();

var agentFilterJavaScript = function(ua,define){
	"use strict";
	var __ua        = ua;
	var __query     = define.QUERY;
	var __path      = ((__ua.isLocal) ? '' : define.DIRECTORY);
	var _jsTxt = '';
	/* ============================================ */
	/* UA別の読み込みJSファイル */
	/* ============================================ */
	var random = Math.floor( Math.random() * 10000 ) + 10000;
	if(__ua.isNF){
		_jsTxt  += '<script type="text/javascript" src="/ddon-members/common/js/ga_launcher.js"></script>';
		_jsTxt  += '<script type="text/javascript" src="../../../common/js/jquery/jquery-1.4.min.js"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/data.js?q='+random+'"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/nf.js' + __query + '"></script>';
	}
	else if(__ua.isSP){
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/libs/jquery.plugins.pack.js"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/libs/creatjs.pack.js"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/libs/bundle.sp.min.js"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/data.js?q='+random+'"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/sp.js' + __query + '"></script>';
	}
	else if(__ua.isPS3Browser){
		_jsTxt  += '<script type="text/javascript" src="/ddon-members/common/js/ga_launcher.js"></script>';
		_jsTxt  += '<script type="text/javascript" src="../../../common/js/jquery/jquery-1.4.min.js"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/data.js?q='+random+'"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/nf.js' + __query + '"></script>';
	}
	else{
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/libs/jquery.plugins.pack.js"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/libs/creatjs.pack.js"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/libs/bundle.pc.min.js"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/data.js?q='+random+'"></script>';
		_jsTxt  += '<script type="text/javascript" src="' + __path +'js/pc.js' + __query + '"></script>';
	};
	document.write(_jsTxt);
};

var agentFilterStyleSheet = function(ua,define){
	"use strict";
	var __ua        = ua;
	var __query     = define.QUERY;
	var __path      = ((__ua.isLocal) ? '' : define.DIRECTORY);
	var _cssTxt     = '';
	/* ============================================ */
	/* UAフィルター */
	/* ============================================ */
	_cssTxt += '<style type="text/css">';
	if (__ua.isNF) {
		_cssTxt += '.consoleHide{display:none;}\n';
		_cssTxt += '.pcOnly{display:none;}\n';
	} else {
		_cssTxt += '.console-ingameOnly{display:none;}\n';
		_cssTxt += '.pcHide{display:none;}\n';
		_cssTxt += '.consoleOnly{display:none;}\n';
	}
	if(__ua.isInGame){_cssTxt += '.ingameHide{display:none;}\n';}
	else{_cssTxt += '.ingameOnly{display:none;}\n';}
	if(__ua.isLauncher){_cssTxt += '.launcherHide{display:none;}\n';}
	else{
		_cssTxt += '.consoleOnly{display:none;}\n';
		_cssTxt += '.launcherOnly{display:none;}\n';
	}
	if(__ua.isPS4NF){
		_cssTxt += '.nfPs4Hide{display:none;}\n';
		_cssTxt += '.nfPc3Only{display:none;}\n';
		_cssTxt += '.nfWinOnly{display:none;}\n';
	}else if(__ua.isPS3NF){
		_cssTxt += '.nfPc3Hide{display:none;}\n';
		_cssTxt += '.nfPc4Only{display:none;}\n';
		_cssTxt += '.nfWinOnly{display:none;}\n';
	}else if(__ua.isWinNF){
		_cssTxt += '.nfWinHide{display:none;}\n';
		_cssTxt += '.nfPc4Only{display:none;}\n';
		_cssTxt += '.nfPs3Only{display:none;}\n';
	}
	if (__ua.isPS3Browser){_cssTxt += '.playstation3Hide{display:none;}\n';}
	else {_cssTxt += '.playstation3Only{display:none;}\n';}
	if (__ua.isPS4Browser){_cssTxt += '.playstation4Hide{display:none;}\n';}
	else {_cssTxt += '.playstation4Only{display:none;}\n';}
	if (__ua.isPSVBrowser){_cssTxt += '.playstationVitaHide{display:none;}\n';}
	else {_cssTxt += '.playstationVitaOnly{display:none;}\n';}
	if (__ua.isSP){
		_cssTxt += '.spHide{display:none;}\n';
		_cssTxt += '.pcOnly{display:none;}\n';
	}
	else {_cssTxt += '.spOnly{display:none;}\n';}
	if (__ua.isiOS){_cssTxt += '.iosHide{display:none;}\n';}
	else {_cssTxt += '.iosOnly{display:none;}\n';}
	if (__ua.isDroid){_cssTxt += '.droidHide{display:none;}\n';}
	else {_cssTxt += '.droidOnly{display:none;}\n';}
	_cssTxt += '</style>\n';
	/* ============================================ */
	/* UA別の読み込みCSSファイル */
	/* ============================================ */
	if(__ua.isNF){_cssTxt += '<link rel="stylesheet" href="' + __path +'css/nf.css' + __query + '"/>';}
	else if(__ua.isPS3Browser){_cssTxt += '<link rel="stylesheet" href="' + __path +'css/nf.css' + __query + '"/>';}
	else if(__ua.isSP){_cssTxt += '<link rel="stylesheet" href="' + __path +'css/sp.css' + __query + '"/>';}
	else{_cssTxt += '<link rel="stylesheet" href="' + __path +'css/pc.css' + __query + '"/>';}
	document.write(_cssTxt);
};
var ua = new UA();
agentFilterJavaScript(ua , window.capcom.define);
agentFilterStyleSheet(ua , window.capcom.define);

var trace=function(o){console.dir(o)};
