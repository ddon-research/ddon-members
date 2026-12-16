/*  JavaScript Document Common.js */

/*
*
* UA別 CSS/JS読み込み
*
*/
if(typeof(count)=="undefined"){var count=0,js ='';}
if(count==0){
	var event_cate = 'シーズン2.0 精霊竜の王';
	var share_txt='【2016年6月30日アップデート】新シーズン開幕！仲間と共に、侵食と戦え';
	var hash_tag ='#DDON #PS3 #PS4';
	var lopt={};
	lopt.title=share_txt;
	lopt.url='https://members.dd-on.jp/info/special/season2_0/top.html';
	
	var __host         = location.host;
	var __href         = location.href;
	var __ua           = navigator.userAgent;
	var isLocal        = (__host == '');
	var isDebug        = ((__host.indexOf('debug-') != -1) ? 1 : 0);
	var isStage        = ((__host.indexOf('stage-') != -1) ? 1 : 0);
	var isIE7          = (__ua.toUpperCase().indexOf('MSIE 7.') != -1) ? 1 : 0;
	var isIE8          = (__ua.toUpperCase().indexOf('MSIE 8.') != -1) ? 1 : 0;
	var isIE9          = (__ua.toUpperCase().indexOf('MSIE 9.') != -1) ? 1 : 0;
	var isiOS          = (__ua.indexOf('iPhone') != -1|| __ua.indexOf('iPad') != -1 || __ua.indexOf('iPod')  != -1) ? 1 : 0;
	var isDroid        = (__ua.indexOf('Android') > 0);
	var isLAUNCHER     = ((__ua.indexOf('LAUNCHER') != -1) ? 1 : 0);
	var isINGAME       = ((__ua.indexOf('GAME') != -1) ? 1 : 0);
	var isPS4Launcher  = ((__ua.indexOf('LAUNCHER-PS4') != -1) ? 1 : 0);
	var isPS3Launcher  = ((__ua.indexOf('LAUNCHER-PS3') != -1) ? 1 : 0);
	var isWinLauncher  = ((__ua.indexOf('LAUNCHER-WIN') != -1) ? 1 : 0);
	var isPS4Game      = ((__ua.indexOf('GAME-PS4') != -1) ? 1 : 0);
	var isPS3Game      = ((__ua.indexOf('GAME-PS3') != -1) ? 1 : 0);
	var isWinGame      = ((__ua.indexOf('GAME-WIN') != -1) ? 1 : 0);
	var isPS4NF        = (isPS4Launcher || isPS4Game);
	var isPS3NF        = (isPS3Launcher || isPS3Game);
	var isWinNF        = (isWinLauncher || isWinGame);
	var isInGame       = (isPS4Game || isPS3Game || isWinGame);
	var isLauncher     = (isPS4Launcher || isPS3Launcher || isWinLauncher);
	var isHD           = ((__ua.indexOf('HD') != -1) ? 1 : 0);
	var isSD           = ((__ua.indexOf('SD') != -1) ? 1 : 0);
	var isPS3Browser   = (__ua.toUpperCase().indexOf('PLAYSTATION 3') != -1) ? 1 : 0;
	var isPS4Browser   = (__ua.toUpperCase().indexOf('PLAYSTATION 4') != -1) ? 1 : 0;
	var isPSVBrowser   = (__ua.toUpperCase().indexOf('PLAYSTATION VITA') != -1) ? 1 : 0;
	var isSP           = (isiOS || isDroid);
	var isNF           = (isLAUNCHER || isINGAME);
	var isPC           = (!isSP && !isNF);
	var isRetroBrowser = (isIE7 || isIE8 || isPS3Browser || isPSVBrowser || isPS4Browser || isIE9);
	var _cssTxt = '';
	if (isNF) {
		_cssTxt += '.consoleHide{display:none;}\n';
		_cssTxt += '.pcOnly{display:none;}\n';	
	} else {
		_cssTxt += '.console-ingameOnly{display:none;}\n';
		_cssTxt += '.pcHide{display:none;}\n';
		_cssTxt += '.consoleOnly{display:none;}\n';
	}
	if(isInGame){_cssTxt += '.ingameHide{display:none;}\n';}
	else{_cssTxt += '.ingameOnly{display:none;}\n';}
	if(isLauncher){_cssTxt += '.launcherHide{display:none;}\n';}
	else{
		_cssTxt += '.consoleOnly{display:none;}\n';
		_cssTxt += '.launcherOnly{display:none;}\n';
	}
	if(isPS4NF){
		_cssTxt += '.nfPs4Hide{display:none;}\n';
		_cssTxt += '.nfPc3Only{display:none;}\n';
		_cssTxt += '.nfWinOnly{display:none;}\n';
	}else if(isPS3NF){
		_cssTxt += '.nfPc3Hide{display:none;}\n';
		_cssTxt += '.nfPc4Only{display:none;}\n';
		_cssTxt += '.nfWinOnly{display:none;}\n';
	}else if(isWinNF){
		_cssTxt += '.nfWinHide{display:none;}\n';
		_cssTxt += '.nfPc4Only{display:none;}\n';
		_cssTxt += '.nfPs3Only{display:none;}\n';
	}
	if (isPS3Browser) {_cssTxt += '.playstation3Hide{display:none;}\n';}
	else {_cssTxt += '.playstation3Only{display:none;}\n';}
	if (isPS4Browser) {_cssTxt += '.playstation4Hide{display:none;}\n';}
	else {_cssTxt += '.playstation4Only{display:none;}\n';}
	if (isPSVBrowser) {_cssTxt += '.playstationVitaHide{display:none;}\n';}
	else {_cssTxt += '.playstationVitaOnly{display:none;}\n';}
	if (isSP) {_cssTxt += '.spHide{display:none;}\n';}
	else {_cssTxt += '.spOnly{display:none;}\n';}
	if (isiOS) {_cssTxt += '.iosHide{display:none;}\n';}
	else {_cssTxt += '.iosOnly{display:none;}\n';}
	if (isDroid) {_cssTxt += '.droidHide{display:none;}\n';}
	else {_cssTxt += '.droidOnly{display:none;}\n';}
	
	document.write('<style type="text/css">' + _cssTxt + '</style>');
	
	if(isNF){
		js  += '<script type="text/javascript" src="/common/js/jquery/jquery-1.4.min.js"></script>';
		js  += '<script type="text/javascript" src="/info/special/season2_0/js/nf.js"></script>';
	}
	else if(isSP){
		js  += '<script type="text/javascript" src="/info/special/season2_0/js/jquery.plugins.pack.js"></script>';
		js  += '<script type="text/javascript" src="/info/special/season2_0/js/sp.js"></script>';
	}
	else{
		js  += '<script type="text/javascript" src="/info/special/season2_0/js/jquery.plugins.pack.js"></script>';
		js  += '<script type="text/javascript" src="/info/special/season2_0/js/creatjs.pack.js"></script>';
		js  += '<script type="text/javascript" src="/info/special/season2_0/js/pc.js"></script>';
	}
	
	document.write(js);
	
	if(isNF){document.getElementById('css').href = '/info/special/season2_0/css/nf.css';}
	else if(isSP){document.getElementById('css').href = '/info/special/season2_0/css/sp.css';}
	else{document.getElementById('css').href = '/info/special/season2_0/css/pc.css';}
	
	count=1;
	
	/* trace */
	function trace(o){try{console.dir(o);}catch(e){}}
		
}


//PC版／スマホ／NetFront版切り替え画像 src設定
setUAimage = function(){
	for (var i=0; i<document.getElementsByTagName("img").length; i++) {
		var targetImg = document.getElementsByTagName("img")[i];
		var dataSrc = targetImg.getAttribute("data-original");
		if (dataSrc){
			
			var reg = /(.*)(?:\.([^.]+$))/;
			var name = dataSrc.match(reg)[1];
			var extension = dataSrc.match(reg)[2];
			
			if(isSP){if(targetImg.className.indexOf('lazy')!=-1){continue;}}
			
			/**  キャラクター独自処理 /***/
			if(targetImg.parentNode.className.indexOf("screenshot")!=-1){
				if(isPC){
					targetImg.src = dataSrc;
					continue;
				}
				if(isNF){continue;}
			}
		
			if (isSP){targetImg.src = name+"_sp."+extension;}
			else if(isNF) {targetImg.src = name+"_nf.jpg";}
			else {targetImg.src = name+"_pc."+extension;}
		}
	}
}

setSPimage = function(){
	for (var i=0; i<document.getElementsByTagName("img").length; i++) {
		var targetImg = document.getElementsByTagName("img")[i];
		var dataSrc = targetImg.getAttribute("data-sp");
		if (dataSrc) {
			targetImg.src = dataSrc;
		}
	}
}

setNFimage = function(){
	for (var i=0; i<document.getElementsByTagName("img").length; i++) {
		var targetImg = document.getElementsByTagName("img")[i];
		var dataSrc = targetImg.getAttribute("data-nf");
		if (dataSrc) {
			targetImg.src = dataSrc;
		}
	}
}

setPCimage = function(){
	for (var i=0; i<document.getElementsByTagName("img").length; i++) {
		var targetImg = document.getElementsByTagName("img")[i];
		var dataSrc = targetImg.getAttribute("data-pc");
		if (dataSrc) {
			targetImg.src = dataSrc;
		}
	}
}


