/* javascript Document common.js */

/* ==================================================================================*/
var event_cate = 'シーズン2.3';
var share_txt='【2017年3月16日 シーズン2.3アップデート】シーズン2、ついに完結 ';
var hash_tag ='#DDON #PS3 #PS4';
var lopt={};
lopt.title=share_txt;
lopt.url='/ddon-members/info/special/season2_3/top.html';
var directory = 'season2_3';
var _version = '?v=0316';

var lopt_campaign={};
var share_txt_campaign = '【2017年3月16日 シーズン2.3アップデート】 シーズン2完結直前！覚者の成長を応援するキャンペーンやイベントを実施中。';
lopt_campaign.title=share_txt_campaign;
lopt_campaign.url='/ddon-members/info/special/season2_3/campaign.html';

var topTitle='シーズン2.3アップデートプレビュー｜ドラゴンズドグマ オンライン(DDON) 公式メンバーサイト：COG';
var campaignTitle='シーズン2.3　カムバックキャンペーン｜ドラゴンズドグマ オンライン(DDON) 公式メンバーサイト：COG';
/* ==================================================================================*/


var url = window.location.href;
var filename = url.match(/\/([^/?#]+?)(?:\.[a-z]+)?(?:[?#;].*)?$/i)[1];
if(isPS4Browser){isRetroBrowser=true;}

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
		js += '<script type="text/javascript" src="/ddon-members/info/special/' + directory + '/js/libs/YtEmbed2.js"></script>';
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

var trace = function(o){
	try{console.dir(o);}catch(e){}
}

setScript();
setCSS();

var isIE = false;
var userAgent = window.navigator.userAgent.toLowerCase();
if( userAgent.match(/(msie|MSIE)/) || userAgent.match(/(T|t)rident/) ) {var isIE = true;}
