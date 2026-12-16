/* javascript Document common.js */


if(typeof(count)=="undefined"){var count=0,js ='';}
if(count==0){

	var event_cate = 'シーズン2.2';
	var share_txt='【2016年12月15日 シーズン2.2アップデート】第10のジョブ解禁、目指せ新大陸（フィンダム）';
	var hash_tag ='#DDON #PS3 #PS4';
	var lopt={};
	lopt.title=share_txt;
	lopt.url='/ddon-members/info/special/season2_2/top.html';
	var directory = 'season2_2';
	var _version = '?v=1214';
	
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
	var isRetroBrowser = (isIE7 || isIE8 || isPS3Browser || isPSVBrowser || isPS4Browser);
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
	
	var setScript = function(){
		"use strict";
		var js ='';
		if(isNF){
			js += '<script type="text/javascript" src="/ddon-members/common/js/jquery/jquery-1.4.min.js"></script>';
			js += '<script type="text/javascript" src="/ddon-members/info/special/' + directory + '/js/nf.js' + _version + '"></script>';
		}
		else if(isSP){
			js += '<script type="text/javascript" src="/ddon-members/info/special/js/jquery.plugins.pack.js"></script>';
			js += '<script type="text/javascript" src="/ddon-members/info/special/' + directory + '/js/sp.js' + _version + '"></script>';
		}
		else{
			js += '<script type="text/javascript" src="/ddon-members/info/special/js/jquery.plugins.pack.js"></script>';
			js += '<script type="text/javascript" src="/ddon-members/info/special/js/creatjs.pack.js"></script>';
			js += '<script type="text/javascript" src="/ddon-members/info/special/' + directory + '/js/jquery.heightLine.js"></script>';
			js += '<script type="text/javascript" src="/ddon-members/info/special/' + directory + '/js/YtEmbed2.js"></script>';
			js += '<script type="text/javascript" src="/ddon-members/info/special/' + directory + '/js/pc.canvas.js' + _version + '"></script>';
			js += '<script type="text/javascript" src="/ddon-members/info/special/' + directory + '/js/pc.js' + _version + '"></script>';
		}
		document.write(js);
	}

	var setCSS = function(){
		"use strict";
		var css ='';
		if(isNF){css += '<link rel="stylesheet" href="/ddon-members/info/special/' + directory + '/css/nf.css' + _version + '"/>';}
		else if(isSP){css += '<link rel="stylesheet" href="/ddon-members/info/special/' + directory + '/css/sp.css' + _version + '"/>';}
		else{css += '<link rel="stylesheet" href="/ddon-members/info/special/' + directory + '/css/pc.css' + _version + '"/>';}
		document.write(css);
	}

	//PC版／スマホ／NetFront版切り替え画像 src設定
	var setUAimage = function(){
		"use strict";
		for (var i=0; i<document.getElementsByTagName("img").length; i++) {
			var targetImg = document.getElementsByTagName("img")[i];
			var dataSrc = targetImg.getAttribute("data-original");
			if (dataSrc){
				var reg = /(.*)(?:\.([^.]+$))/;
				var name = dataSrc.match(reg)[1];
				var extension = dataSrc.match(reg)[2];
				if(isSP){if(targetImg.className.indexOf('lazy')!=-1){continue;}}
			}
		}
	}

	var setSPimage = function(){
		"use strict";
		for (var i=0; i<document.getElementsByTagName("img").length; i++) {
			var targetImg = document.getElementsByTagName("img")[i];
			var dataSrc = targetImg.getAttribute("data-sp");
			if (dataSrc) {
				if(targetImg.className.indexOf('lazy')==-1){
					targetImg.src = dataSrc;
				}
			}
		}
	}

	var setNFimage = function(){
		"use strict";
		for (var i=0; i<document.getElementsByTagName("img").length; i++) {
			var targetImg = document.getElementsByTagName("img")[i];
			var dataSrc = targetImg.getAttribute("data-nf");
			if (dataSrc) {
				targetImg.src = dataSrc;
			}
		}
	}

	var setPCimage = function(){
		"use strict";
		for (var i=0; i<document.getElementsByTagName("img").length; i++) {
			var targetImg = document.getElementsByTagName("img")[i];
			var dataSrc = targetImg.getAttribute("data-pc");
			if (dataSrc){
				targetImg.src = dataSrc;
			}
		}
	}

	var trace = function(o){try{console.dir(o);}catch(e){}}
	
	setScript();
	setCSS();
	
	count++;
}
	
