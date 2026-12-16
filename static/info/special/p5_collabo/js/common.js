/*  JavaScript Document Common.js */

/*
*
* UA別 CSS/JS読み込み
*
*/
if(typeof(count)=="undefined"){var count=0,js ='',css ='';}
if(count==0){
	var event_cate = 'ペルソナ5 × ドラゴンズドグマ オンライン';
	var share_txt='『ペルソナ5』の怪盗団が『ドラゴンズドグマ オンライン』に参上！？限定イベントをクリアすると怪盗団になりきれる装備が必ずもらえる！';
	var hash_tag ='#DDON #ペルソナ５ #PS3 #PS4';
	var lopt={};
	lopt.title=share_txt;
	lopt.url='/ddon-members/info/special/p5_collabo/top.html';
	
	if(!isRetroBrowser){isRetroBrowser = (__ua.toUpperCase().indexOf('PLAYSTATION 4') != -1) ? 1 : 0;}
	
	if(isNF){
		css  += '<link rel="stylesheet" href="/ddon-members/info/special/p5_collabo/css/nf.css?v=0929"/>';
	}
	else if(isSP){
		css  += '<link rel="stylesheet" href="/ddon-members/info/special/p5_collabo/css/sp.css?v=0929"/>';
	}
	else{
		css  += '<link rel="stylesheet" type="text/css" media="(min-width: 980px)" href="/ddon-members/info/special/p5_collabo/css/pc.css?v=0929">';
		css  += '<link rel="stylesheet" type="text/css" media="(max-width: 979px)" href="/ddon-members/info/special/p5_collabo/css/sp.css?v=0929">';
	}
	
	document.write(css);
	
	
	if(isNF){
		js  += '<script type="text/javascript" src="/ddon-members/common/js/jquery/jquery-1.4.min.js"></script>';
		js  += '<script type="text/javascript" src="/ddon-members/info/special/season2_1/js/nf.js?v=0929"></script>';
	}
	else if(isSP){
		js  += '<script type="text/javascript" src="/ddon-members/info/special/js/jquery.plugins.pack.js"></script>';
		js  += '<script type="text/javascript" src="/ddon-members/info/special/season2_1/js/sp.js?v=0929"></script>';
	}
	else{
		js  += '<script type="text/javascript" src="/ddon-members/info/special/js/jquery.plugins.pack.js"></script>';
		js  += '<script type="text/javascript" src="/ddon-members/info/special/js/creatjs.pack.js"></script>';
		js  += '<script type="text/javascript" src="/ddon-members/info/special/p5_collabo/js/pc.js?v=0929"></script>';
	}
	
	document.write(js);
	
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
		}
	}
}

setSPimage = function(){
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
		if (dataSrc){
			targetImg.src = dataSrc;
		}
	}
}