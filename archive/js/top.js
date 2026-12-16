/*
*
* JavaScript Document js/top.js
*
*/


$(function(){

	try{
		sliderInt();
		tabInt();
		pickupInt();
		setGA();
	}
	catch(e){}

	$('#blankTarget').attr("target","_blank");
	

});


/*
*
* setGA
*
*/
setGA = function(){

	/*フローティングバナー*/
	$('#js-bannerWrap a').click(function(){
		var lbl_str = $(this).find('img')[0].alt;
		trackEvent('フローティングバナー' , 'クリック' , lbl_str);
	});

	$('#informationTab a').click(function(){
		var lbl_str = $(this)[0].innerText;
		trackEvent('お知らせタブ' , 'クリック' , lbl_str);
	});

	$('#js-infomationBody a').click(function(){
		var val = $(this)[0].href;
		if(val.indexOf(__host) != -1){
			var a = val.split(__host);
			val = a[1];
		}
		trackEvent('お知らせ一覧' , 'クリック' , val);
	});
}


/*
 * PickupInt
 *
 */
pickupInt = function() {
	var pickupPage=1;
	$('#js-pickupBtn').click(function() {
		requestPickup(pickupPage);
		pickupPage++;
		return false;
	});
}

/*
*
* requestPickup
*
*/
requestPickup = function(val) {
	$.ajax({
		type:"get",
		url:"api/info/pickuplist/"+val,
		success: function(msg) {
//			alert(msg);
			$('#pickup > ._parts_topicsList > .newList > ul').append(msg);
		}
	});
}

/*
 *
 * tabInt
 *
 */
var btnArrival,btnService,btnEvent,btnUp,btnEtc;
var arrivalArea,serviceArea,eventArea,upArea,etcArea;
var areaList,btnList;

tabInt = function(){
	btnArrival  = document.getElementById('listArrival');
	btnService  = document.getElementById('listService');
	btnEvent    = document.getElementById('listEvent');
	btnUp       = document.getElementById('listUp');
	btnEtc      = document.getElementById('listEtc');
	btnList     = [btnArrival , btnService , btnEvent , btnUp , btnEtc];
	arrivalArea = document.getElementById('arrival');
	serviceArea = document.getElementById('service');
	eventArea   = document.getElementById('event');
	upArea      = document.getElementById('up');
	etcArea     = document.getElementById('etc');
	areaList    = [arrivalArea , serviceArea , eventArea , upArea , etcArea];
	btnArrival.onclick = function(){tabChage(this);return false;}
	btnService.onclick = function(){tabChage(this);return false;}
	btnEvent.onclick   = function(){tabChage(this);return false;}
	btnUp.onclick      = function(){tabChage(this);return false;}
	btnEtc.onclick     = function(){tabChage(this);return false;}
	tabChage = function(that){
		for(var i in areaList){
			btnList[i].getElementsByTagName('a')[0].className='';
		}
		var catId;
		switch(that.id){
			case 'listArrival':
				btnArrival.getElementsByTagName('a')[0].className='active';
				catId=0;
				break;
			case 'listService':
				btnService.getElementsByTagName('a')[0].className='active';
				catId=1;
				break;
			case 'listEvent':
				btnEvent.getElementsByTagName('a')[0].className='active';
				catId=2;
				break;
			case 'listUp':
				btnUp.getElementsByTagName('a')[0].className='active';
				catId=3;
				break;
			case 'listEtc':
				btnEtc.getElementsByTagName('a')[0].className='active';
				catId=4;
				break;
		}
		requestInfo(catId);
	}
}

requestInfo = function(count){
	//val = val.replace('list','');
	$.ajax({
		type:"get",
		url:"api/info/toplist/"+count,
		success: function(msg) {
	//		alert(msg);
			$('#index-infomation > ._parts_informationList').replaceWith(msg);
			$('#js-infomationBody a').click(function(){
				var val = $(this)[0].href;
				if(val.indexOf(__host) != -1){
					var a = val.split(__host);
					val = a[1];
				}
				trackEvent('お知らせ一覧' , 'クリック' , val);
			});
		}
	});
//	alert('requestInfo(' + val.toLowerCase() + ')');
}


/*
*
* sliderInt
*
*/

/*===============================================*/
var sec 　= 5000;/* ローテイションの間隔 */
var start = 0;/* 初期ナンバー */
var _rate = 0.9;/*アニメのスピード*/
/*===============================================*/
var floatingTimer,floatingFlag=true;
var bannerList,bannerNaviList,bannerNum,wid,stage;
var num=0,activeNum=100,maxN;
var prevBtn,nextBtn,flag;
var _rate = 0.9;
var _obj = {};
var _idx;

sliderInt = function(){
	bannerList = $('#js-bannerList li');
	bannerList.each(function(index, element) {
		$(element).attr('id', 'bnr'+ index);
	});
	
	creatNavi(bannerList);
	stage          =  $('#js-bannerSlider');
	bannerNum      = bannerList.length;
	maxN           = bannerList.length - 1;
	wid            = (590+4)*bannerNum;
	prevBtn        = $('#js-prevBtn');
	nextBtn        = $('#js-nextBtn');
	bannerNaviList = $('#js-bannerSlider_bannerNav li');
	
	

	/*=======================*/
	settingSlider();
	/*=======================*/

	/*=======================*/
	if(!isRetroBrowser){
		$(window).resize(function(){riseze();});
		riseze();
	}
	$('#js-bannerWrap').bind({
		'touchstart': function(e) {
			this.touchX = event.changedTouches[0].pageX;
			this.slideX = $(this).position().left;
		},
		'touchmove': function(e) {
			e.preventDefault();
			this.slideX = this.slideX - (this.touchX - event.changedTouches[0].pageX );
			this.touchX = event.changedTouches[0].pageX;
		},
		'touchend': function(e) {
			if (this.slideX < -30) {nextBtn.click();}
			if (this.slideX > 30) {prevBtn.click();}
		}
	});
	/*=======================*/
}

riseze = function(){
	var k = 1/490;
	var w = $(window).width();
	var d = 180/590;
	var e = 190/650;
	if(w<665){
		$('._parts_informationBannerSlider .bannerStage').css('zoom',w * k);
		$('._parts_informationBannerSlider').css('height',w * d + 10 +'px');
		$('#js-bannerSlider_bannerNav').css('top',w * d - 15 +'px');
	}else{
		$('._parts_informationBannerSlider .bannerStage').css('zoom',1);
		$('._parts_informationBannerSlider').css('height','auto');
		$('#js-bannerSlider_bannerNav').css('top','131px');
	}
}

stopSlider = function(){
	clearInterval(floatingTimer);
}

startSlider = function(){
	floatingTimer = setInterval('floatingActionSlider()',sec);
}

settingSlider = function(){
	prevBtn.click(function(){
		if(flag){
			num = activeNum;
			if(num>0) {num--;}
			else{num = maxN;}
			actionBanner(num , 'RIGHT');
		}
		return false;
	});
	nextBtn.click(function(){
		if(flag){
			num = activeNum;
			if(num<maxN){num++;}
			else{num=0;}
			actionBanner(num , 'LEFT');
		}
		return false;
	});
	for(var i=0; i<bannerNum; i++){
		bannerNaviList[i].onclick = function(){
			if(flag){
				clickBannerNaviHandler(this);
			}
			return false;
		}
	}
	flag=true;
	actionBanner(0,'LEFT');
	stage.hover(
		function(){floatingFlag = false;},
		function(){floatingFlag = true;}
	);
	/*=======================*/
	startSlider();
	/*=======================*/
}

function floatingActionSlider(){
	if(floatingFlag){
		if(flag){
			num = activeNum;
			if(num<maxN){num++;}
			else{num=0;}
			actionBanner(num , 'LEFT');
		}
	}
}


function slideSet(ar){
	clearInterval(floatingTimer);
	var trgPrev = $('#'+ar['prev']['me'].getAttribute('id'));
	var trgMain = $('#'+ar['main']['me'].getAttribute('id'));
	trgPrev.css('left',ar['prev']['d'] + 'px');
	trgPrev.animate({'left':ar['prev']['c'] + 'px'},300);
	trgMain.css('left',ar['main']['d'] + 'px');
	trgMain.animate({'left':ar['main']['c'] + 'px'},300,function(){
		flag=true;
		floatingTimer = setInterval('floatingActionSlider()',sec);
	});
	return false;
}


var prev2,next2,prev1,next1,ar;
function actionBanner(num,v){
	
	
	
	
	if(activeNum!=num){
		if(activeNum!=100){
			flag=false;
			if(activeNum!=0){prev1 = activeNum-1;}
			else {prev1=maxN;}

			if(activeNum>=maxN){next1 = 0;}
			else{next1= activeNum+1;}
			//trace('移動前　prev: '+ prev1 +' num: '+activeNum+' next: ' + next1);
		}

		if(num!=0){prev2 = num-1;}
		else {prev2=maxN;}
		if(num>=maxN){next2=0;}
		else{next2=num+1;}
		
		//trace('移動後　prev: '+ prev2 +' num: '+ num +' next: ' + next2);
		for(var i=0; i<bannerNum; i++){bannerList[i].style.display='none';}
		
		if(activeNum!=100){
			
			var la = [prev1,activeNum,next1];
			var lb = [prev2,num,next2];
			var lc = [];
			for(var a=0; a<la.length; a++){
				for(var b=0; b<lb.length; b++){
					if(la[a]==lb[b]){
						lc.push(lb[b]);
					}
				}
			}
			
			bannerList[num].style.display='block';
			bannerList[activeNum].style.display='block';
			switch(v){
				case 'RIGHT':
					ar={
						'main':{'me':bannerList[num],'d': '-450','c': '0'},
						'prev':{'me':bannerList[activeNum],'d':'0','c': '900'}
					};
					slideSet(ar);
					break;

				case 'LEFT':
					ar={
						'main':{'me':bannerList[num],'d': '450' ,'c': '0'},
						'prev':{'me':bannerList[activeNum],'d':'0','c': '-450'}
					};
					slideSet(ar);
					break;

			}
		}else{
			/*初期位置の設定*/
			bannerList[num].style.display='block';
			bannerList[num].style.left = '0px';
		}

		/*　下部ナビの制御　*/
		for(var i=0; i<bannerNum; i++){
			bannerNaviList[i].getElementsByTagName('a')[0].className='';
		}
		bannerNaviList[num].getElementsByTagName('a')[0].className='active';
		activeNum = num;
	}

}

function clickBannerNaviHandler(e){
	var n = Number(e.innerText);
	if(!n){
	　n = Number(e.textContent);
	}
	var str;
	if(activeNum<n){str='LEFT';}
	else{str='RIGHT';}
	actionBanner(n , str);
}

function creatNavi(bannerList){
	var elm='<ul>';
	for(var i=0; i<bannerList.length; i++){
		var cls='';
		if(i==0){ cls='active';}
		elm+='<li><a href="#" class="'+ cls +'">'+ i +'</a></li>';
	}
	elm += '</ul>';
	document.getElementById('js-bannerSlider_bannerNav').innerHTML = elm;
	/**
	if (String(navigator.userAgent).toLowerCase().indexOf('firefox') != -1){
		document.getElementById('js-bannerSlider_bannerNav').style.visibility = 'hidden';
	}
	/**/
}

function GetQueryString(){
	var result = {};
	if( 1 < window.location.search.length ){
		// 最初の1文字 (?記号) を除いた文字列を取得する
		var query = window.location.search.substring( 1 );
		// クエリの区切り記号 (&) で文字列を配列に分割する
		var parameters = query.split( '&' );
		for( var i = 0; i < parameters.length; i++ ){
			// パラメータ名とパラメータ値に分割する
			var element = parameters[ i ].split( '=' );
			var paramName = decodeURIComponent( element[ 0 ] );
			var paramValue = decodeURIComponent( element[ 1 ] );
			// パラメータ名をキーとして連想配列に追加する
			result[ paramName ] = paramValue;
		}
	}
	return result;
}