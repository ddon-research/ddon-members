$(function(){
  "use strict";
  //////////////////////////////////////////////////////////////////
  /* SNS */
  //////////////////////////////////////////////////////////////////
  $('.sns-tw a').twlink({msg:window.capcom.define.SHARE_TEXT + ' ' + window.capcom.define.SITE_URL + ' ' + window.capcom.define.HASH_TAG});
  $('.sns-fb a').fblink({url:window.capcom.define.SITE_URL});
  $('.sns-ln a').lnlink({title:window.capcom.define.SHARE_TEXT , url:window.capcom.define.SITE_URL});

  //////////////////////////////////////////////////////
  // PLAX
  //////////////////////////////////////////////////////
  var pageTopBtn;
  var page = {
    'top'     : new window.capcom.TopPage(),
    'story'   : new window.capcom.StoryPage(),
    'dungeon' : new window.capcom.DungeonPage(),
    'ability' : new window.capcom.AbilityPage(),
    'war'     : new window.capcom.WarPage(),
    'patch'   : new window.capcom.PatchPage(),
  }

  var transitionAnimation = new window.capcom.TransitionAnimation();
  var spNavi = new window.capcom.SpNavigation({
		target : '#nav',
		stage  : '#wrap',
    head   : '#header',
	});

  var pjax = new window.capcom.PjaxWrapper();

  var nextURL;
  var nowPage;
  // pageInit
  pjax.pageInit = function( href ){
    //trace('pageInit');
  };

  // pageEnd
  pjax.pageEnd = function( href , next ){
    //trace('pageEnd');
    if(href===next){return false;}
    transitionAnimation.callBack = function(){
      if (page[getFileName(href)]) page[getFileName(href)].end();
      if (pageTopBtn) pageTopBtn.end();
      pjax.pageLoad(next);
    }.bind(this);
    transitionAnimation.show();
  }

  // pageStart
  pjax.pageStart=function( href ){
    //trace('pageStart');
    if($('#transitionAnimation').css('display')!='none'){
      transitionAnimation.callBack = function(){};
      transitionAnimation.hide();
    }
    //google Analitycs
    trackPageView('/ddon-members/info/special/season3_4/' + getFileName(href)+'.html' , document.title);
  }

  // pageReander
  pjax.pageReander=function(href){
    //trace('pageReander');
    nowPage = getFileName(href);
    if (page[nowPage]) page[nowPage].start();
    pageTopBtn = new window.capcom.PageTopBtn(nowPage);
    //////////////////////////////////////////////////////////////////
    // Youtube 動画
    //////////////////////////////////////////////////////////////////
    $('.youtube').each(function(){
            var href = $(this).attr('href') || '';
            var m = /(?:youtube\.com\/watch\?[^#]*?v=|youtu\.be\/)([A-Za-z0-9_-]{11})/i.exec(href);
            if (!m) return;
            var box = $('<div class="youtubeBox" style="position:relative;width:100%;max-width:640px;aspect-ratio:16/9;margin:12px auto;background:#000;"><iframe src="https://www.youtube-nocookie.com/embed/' + m[1] + '?rel=0" frameborder="0" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen loading="lazy" style="position:absolute;inset:0;width:100%;height:100%;border:0;"></iframe></div>');
            $(this).replaceWith(box);
          });
    //////////////////////////////////////////////////////////////////
    // click event
    //////////////////////////////////////////////////////////////////
    $('#nav a').on('click',function(e){
      if(nowPage!=getFileName(e.target.href)){
        trackEvent(window.capcom.define.EVENT_CATE,'click', 'nav('+e.target.innerHTML+')');
      }
    }.bind(this));


  };

  window.addEventListener('popstate', function(e) {
    if (page[nowPage]) page[nowPage].end();
    $('#transitionAnimation').hide();
  });
  // init
  pjax.init();


  //////////////////////////////////////////////////////
  // footerContents
	//////////////////////////////////////////////////////
  if(String(location.host).toLowerCase().indexOf('localhost') != -1){
    $('#footerContents').addClass('debug');
  }else{
  	var loader = new window.capcom.HTMLLoader();
  	loader.complate=function(html){
      $('#footerContents').append(html);
    }
  	loader.load({
  		'url':'/ddon-members/component/base/footerContents.html',
  		'separation':'<!--###loadContents###-->'
  	});
  }

  //////////////////////////////////////////////////////////////////
  // IEスクロール
  //////////////////////////////////////////////////////////////////
  if(navigator.userAgent.match(/MSIE 10/i) || navigator.userAgent.match(/Trident\/7\./) || navigator.userAgent.match(/Edge\/12\./)) {
    var ScrollLength = 300;
    var ScrollSpeed = 300;
    var mousewheelevent = 'onwheel' in document ?'wheel':'onmousewheel' in document?'mousewheel':'DOMMouseScroll';
    $(document).on(mousewheelevent,function(e){
        e.preventDefault();
        var delta = e.originalEvent.deltaY ? -(e.originalEvent.deltaY) : e.originalEvent.wheelDelta ? e.originalEvent.wheelDelta : -(e.originalEvent.detail);
        if (delta < 0){ var ScrollSet =  $(document).scrollTop()+ScrollLength;}
        else{var ScrollSet =  $(document).scrollTop()-ScrollLength;}
        $('html,body').stop().animate({scrollTop:ScrollSet},ScrollSpeed);
        return false;
    });
  }

  //////////////////////////////////////////////////////////////////
  // cookieの制御
  //////////////////////////////////////////////////////////////////
  /*
  var cookieManager = new window.capcom.CookieManager();
  var cookieValu = cookieManager.getCookie('season3_4');
  if(!cookieValu){
    cookieManager.setCookie({'name':'season3_4','value':'visited','expires':336});
    $(".youtube").click();
  }
  else{

  }
  /**/
});

function getFileName(href){ var m = String(href || '').match(/\/([^/?#]+?)(?:\.[a-z]+)?(?:[?#;].*)?$/i); return m ? m[1] : 'top'; }
