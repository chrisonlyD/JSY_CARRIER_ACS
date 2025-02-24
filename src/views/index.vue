<template>


  <div class="app-container home">
    <div class="erweimaDiv">
      <div style="height:30px;line-height:30px;font-size: 14px;color: #000000;">手机浏览器扫描下载APP</div>
<!--      http://113.204.76.162:28989/pda/download/pdaApk/240321-->
<!--      <img src="../assets/images/apk/apk240517.png" width="150px" height="150px" class="background"  alt=""/>-->
      <img src="../assets/images/apk/apk240724.png" width="150px" height="150px" class="background"  alt=""/>
    </div>
  </div>
</template>

<script>
export default {
  name: "Index",
  data() {
    return {
      // 版本号
      version: "3.6.1",
    };
  },
  created() {
  },
  mounted(){
  },
  methods: {
    goTarget(href) {
      window.open(href, "_blank");
    },

  }

};
</script>

<style scoped lang="scss">
.background{

}
.erweimaDiv{
  position: absolute;
  top: 0px;
  right: 60px;
  width:200px;
  height:200px;
  text-align: center;
  background-color: lightgray;
}
.home {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  position:absolute;
  height: 100%;
  width: 100%;
  background-image: url("../assets/images/index-background.jpg");
  background-repeat: no-repeat;
  background-size:1980px 1043px;
  background-attachment:fixed;
  blockquote {
    padding: 10px 20px;
    margin: 0 0 20px;
    font-size: 17.5px;
    border-left: 5px solid #eee;
  }
  hr {
    margin-top: 20px;
    margin-bottom: 20px;
    border: 0;
    border-top: 1px solid #eee;
  }
  .col-item {
    margin-bottom: 20px;
  }

  ul {
    padding: 0;
    margin: 0;
  }

  font-family: "open sans", "Helvetica Neue", Helvetica, Arial, sans-serif;
  font-size: 13px;
  color: #676a6c;
  overflow-x: hidden;

  ul {
    list-style-type: none;
  }

  h4 {
    margin-top: 0px;
  }

  h2 {
    margin-top: 10px;
    font-size: 26px;
    font-weight: 100;
  }

  p {
    margin-top: 10px;

    b {
      font-weight: 700;
    }
  }

  .update-log {
    ol {
      display: block;
      list-style-type: decimal;
      margin-block-start: 1em;
      margin-block-end: 1em;
      margin-inline-start: 0;
      margin-inline-end: 0;
      padding-inline-start: 40px;
    }
  }
}
</style>

