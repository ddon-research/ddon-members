/*
 * javascript Document  hoge.js
 */
 
/**
 *
 * ■環境
 * isLocal,isDebug,isStage...........................ローカル環境,debug環境,stage環境の場合true
 *
 * ■UA
 * isIE7,isIE8.......................................IE7,8の場合true
 * isiOS,isDroid.....................................iOS,Androidの場合true
 * isLAUNCHER,isINGAME,..............................ランチャー環境,インゲーム環境の場合true
 * isPS4Launcher,isPS3Launcher,isWinLauncher.........ランチャー環境(PS4,PS3,Win)の場合true
 * isPS4Game,isPS3Game,isWinGame.....................インゲーム環境(PS4,PS3,Win)の場合true
 * isPS4NF,isPS3NF,isWinNF...........................ネットフロント環境(PS4,PS3,Win)の場合true
 * isHD,isSD.........................................(HD環境,SD環境)の場合true
 * isSP,isNF.........................................(スマホ環境,ネットフロント環境)の場合true
 * isPS3Browser,isPS4Browser,isPSVBrowser............実機フルブラウザ環境(PS3,PS4,PSVITA)の場合true
 *
 * ■UAフィルター
 * .consoleHide......................................ネットフロント環境でのみdisplay:none;
 * .consoleOnly......................................ネットフロント環境でのみdisplay:block;
 * .pcOnly...........................................PC/SP環境でのみdisplay:block;
 * .pcHide...........................................PC/SP環境でのみdisplay:none;
 * .nfPs4Hide........................................ネットフロント環境かつPS4環境のみdisplay:none;
 * .nfPs3Hide........................................ネットフロント環境かつPS3環境のみdisplay:none;
 * .nfWinHide........................................ネットフロント環境かつPC環境のみdisplay:none;
 * .nfPs4Only........................................ネットフロント環境かつPS4環境のみdisplay:block;
 * .nfPs3Only........................................ネットフロント環境かつPS3環境のみdisplay:block;
 * .nfWinOnly........................................ネットフロント環境かつPC環境のみdisplay:block;
 * .spHide...........................................スマホ環境でのみdisplay:none;
 * .spOnly...........................................スマホ環境でのみdisplay:block;
 * .iosHide..........................................iOS環境でのみdisplay:none;
 * .iosOnly..........................................iOSでのみdisplay:block;
 * .droidHide........................................Android環境でのみdisplay:none;
 * .droidOnly........................................Androidでのみdisplay:block;
 * 
**/

var css='';
if(isNF){css = '<link rel="stylesheet" href="css/style_nf.css"/>';}
else{css = '<link rel="stylesheet" href="css/style.css"/>';}
document.write(css);


function showDL(className){
	if(!isNF){
		var elm = '<div class="dl consoleHide"><a href="http://www.dd-on.jp/pc/?starting=Win" target="_blank"><img src="img/btn_dl_off.jpg" width="100%" class="ov '+ className +'"></a></div>';
		document.write(elm);
		$('.'+ className).click(function(){
			trackEvent('restart3_0','クリック',className);
		});
	}
}

addOnload(function(){
	setUAimage();
});

//PC版／スマホ／NetFront版切り替え画像 src設定
setUAimage = function(){
	var spFlag = isSP;
	var nfFlag = isNF;
	if(!isNF){if(window.innerWidth<640){spFlag=1;};}
	for (var i=0; i<document.getElementsByTagName("img").length; i++) {
		var targetImg = document.getElementsByTagName("img")[i];
		var dataSrc = targetImg.getAttribute("data-src");
		if (dataSrc) {
			var reg = /(.*)(?:\.([^.]+$))/;
			var name = dataSrc.match(reg)[1];
			var extension = dataSrc.match(reg)[2];
			if (spFlag) {
				targetImg.src = name+"_s.jpg";
			} else if (nfFlag) {
				targetImg.src = name+"_nf.jpg";
			} else {
				targetImg.src = dataSrc;
			}
			targetImg.parentNode.style.display = "block";
		}
	}
}


$(document).ready(function(){
	
	var txt='今復帰すると、強力な装備がすぐにもらえる！！ 【2017年9月7日まで カムバックキャンペーン】',
	hashTag ='#DDON #PS3 #PS4';
	
	var lopt={};
	lopt.title=txt;
	lopt.url=location.href;
	$('a#js-tw').twlink({msg:txt + ' ' + lopt.url + ' ' + hashTag});
	$('a#js-fb').fblink({url:lopt.url});
	$('a#js-ln').lnlink(lopt);
	
	$('.ov').hover(function(){
		$(this).attr('src', $(this).attr('src').replace('_off', '_on'));
	}, function(){
		if (!$(this).hasClass('currentPage')) {
			$(this).attr('src', $(this).attr('src').replace('_on', '_off'));
		}
	});
	
	$('a[href^=#]').click(function(){
		var speed = 500;
		var href= $(this).attr("href");
		var target = $(href == "#" || href == "" ? 'html' : href);
		var position = target.offset().top;
		$("html, body").animate({scrollTop:position}, speed, "swing");
		return false;
	});
	
	$('a.btnStart_gscp').click(function(){trackEvent('restart3_0','クリック','btnStart_gscp');});
	$('a.btnStart').click(function(){trackEvent('restart3_0','クリック','btnStart');});
	$('a.cpBanner').click(function(){trackEvent('restart3_0','クリック','btnCpBanner');});
	$('.line a').click(function(){trackEvent('restart3_0','クリック','shareLine');});
	$('.facebook a').click(function(){trackEvent('restart3_0','クリック','shareFacebook');});
	$('.twitter a').click(function(){trackEvent('restart3_0','クリック','shareTwitter');});
});


