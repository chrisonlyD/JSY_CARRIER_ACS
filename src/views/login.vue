<template>
  <div class="login" >
    <el-form ref="loginForm" :model="loginForm" :rules="loginRules" class="login-form">
      <!-- <h2 class="title"><img :src="logo" class="login-sidebar-logo" />数智循环管理系统</h2> -->
      <h2 class="title">数智循环管理系统</h2>
      <el-form-item prop="company">
        <el-select style="width:100%;" v-model="loginForm.companyId" placeholder="请选择服务中心"
                   auto-complete="off">
          <el-option
            v-for="item in companyList"
            :key="item.id"
            :label="item.name"
            :value="item.id"></el-option>
          <svg-icon slot="prefix" icon-class="clipboard" class="el-input__icon input-icon" />
        </el-select>
      </el-form-item>
      <el-form-item prop="company">
        <el-select style="width:100%;" v-model="loginTypeValue" placeholder="请选择跳转页面"
                   auto-complete="off">
          <el-option
            v-for="item in loginTypeOption"
            :key="item.path"
            :label="item.name"
            :value="item.path"></el-option>
          <svg-icon slot="prefix" icon-class="clipboard" class="el-input__icon input-icon" />
        </el-select>
      </el-form-item>
      <el-form-item prop="username">
        <el-input
          v-model="loginForm.username"
          type="text"
          auto-complete="off"
          placeholder="账号">
          <svg-icon slot="prefix" icon-class="user" class="el-input__icon input-icon" />
        </el-input>
      </el-form-item>
      <el-form-item prop="password">
        <el-input
          v-model="loginForm.password"
          type="password"
          auto-complete="off"
          placeholder="密码"
          @keyup.enter.native="handleLogin"
        >
          <svg-icon slot="prefix" icon-class="password" class="el-input__icon input-icon" />
        </el-input>
      </el-form-item>
      <el-form-item prop="code" v-if="captchaEnabled">
        <el-input
          v-model="loginForm.code"
          auto-complete="off"
          placeholder="验证码"
          style="width: 63%"
          @keyup.enter.native="handleLogin"
        >
          <svg-icon slot="prefix" icon-class="validCode" class="el-input__icon input-icon" />
        </el-input>
        <div class="login-code">
          <img :src="codeUrl" @click="getCode" class="login-code-img"/>
        </div>
      </el-form-item>
      <!-- <el-checkbox v-model="loginForm.rememberMe" style="margin:0px 0px 25px 0px;">记住密码</el-checkbox> -->
    <br/>
      <el-form-item style="width:100%;">
        <el-button
          :loading="loading"
          size="medium"
          type="primary"
          style="width:100%;"
          @click.native.prevent="handleLogin"
        >
          <span v-if="!loading">登 录</span>
          <span v-else>登 录 中...</span>
        </el-button>
        <div style="float: right;" v-if="register">
          <router-link class="link-type" :to="'/register'">立即注册</router-link>
        </div>
      </el-form-item>
    </el-form>
    <!--  底部  -->
    <div class="el-login-footer">
      <!-- <span>Copyright © 2022-2025 ccgoyi.com All Rights Reserved.</span> -->
    </div>
  </div>
</template>

<script>
import logoImg from '@/assets/logo/logo.png'
import { getCodeImg } from "@/api/login";
import { getCompanyNameList } from "@/api/system/company";
import Cookies from "js-cookie";
import { encrypt, decrypt } from '@/utils/jsencrypt'

export default {
  name: "Login",
  data() {
    return {
      logo: logoImg,
      codeUrl: "",
      loginForm: {
        companyId: null,
        username: null,
        password: null,
        rememberMe: false,
        code: "",
        uuid: ""
      },
      companyList: [],
      loginRules: {
        username: [
          { required: true, trigger: "blur", message: "请输入您的账号" }
        ],
        password: [
          { required: true, trigger: "blur", message: "请输入您的密码" }
        ],
        code: [{ required: true, trigger: "change", message: "请输入验证码" }]
      },
      loading: false,
      // 验证码开关
      captchaEnabled: true,
      // 注册开关
      register: false,
      redirect: undefined,
      loginTypeOption: [{
        name: '管理后台',
        path: '/'
      }, {
        name: 'ICS交付看板',
        path: '/big-data-view-ics'
      }],
      loginTypeValue: '/'
    };
  },
  watch: {
    $route: {
      handler: function(route) {
        this.redirect = route.query && route.query.redirect;
      },
      immediate: true
    }
  },
  created() {
    this.getCode();
    this.getCookie();
    this.getCompanyList();
  },
  methods: {
    getCompanyList() {
      getCompanyNameList().then(res => {
        this.companyList = res.data
      });
    },
    getCode() {
      getCodeImg().then(res => {
        this.captchaEnabled = res.captchaEnabled === undefined ? true : res.captchaEnabled;
        if (this.captchaEnabled) {
          this.codeUrl = "data:image/gif;base64," + res.img;
          this.loginForm.uuid = res.uuid;
        }
      });
    },
    getCookie() {
      const username = Cookies.get("username");
      const password = Cookies.get("password");
      const companyId = Cookies.get('companyId')
      const rememberMe = Cookies.get('rememberMe')
      this.loginForm = {
        companyId: companyId === undefined ? this.loginForm.companyId : Number(companyId),
        username: username === undefined ? this.loginForm.username : username,
        password: password === undefined ? this.loginForm.password : decrypt(password),
        rememberMe: rememberMe === undefined ? false : Boolean(rememberMe)
      };
    },
    handleLogin() {
      this.$refs.loginForm.validate(valid => {
        if (valid) {
          this.loading = true;
          if (this.loginForm.rememberMe) {
            Cookies.set("companyId", this.loginForm.companyId, { expires: 30 });
            Cookies.set("username", this.loginForm.username, { expires: 30 });
            Cookies.set("password", encrypt(this.loginForm.password), { expires: 30 });
            Cookies.set('rememberMe', this.loginForm.rememberMe, { expires: 30 });
          } else {
            Cookies.remove("username");
            Cookies.remove("password");
            Cookies.remove('rememberMe');
          }
          this.$store.dispatch("Login", this.loginForm).then(() => {
            if(this.loginTypeValue === '/'){
              this.$router.push({ path: this.redirect || "/" }).catch(()=>{});
            }else {
              this.$router.push({ path: this.loginTypeValue }).catch(()=>{});
            }
          }).catch(() => {
            this.loading = false;
            if (this.captchaEnabled) {
              this.getCode();
            }
          });
        }
      });
    }
  }
};
</script>

<style rel="stylesheet/scss" lang="scss">
.login-sidebar-logo {
  width: 40%;
  height: 30%;
  vertical-align: middle;
}

.login {
  display: flex;
  justify-content: flex-end;
  align-items: center;

  position:absolute;
  height: 100%;
  width: 100%;
  background-image: url("../assets/images/login-background.jpg");
  background-repeat: no-repeat;
  background-size:100% 100%;
  background-attachment:fixed;
}
.title {
  margin: 0px auto 30px auto;
  text-align: center;
  color: #000000;
}

.login-form {
  border-radius: 5px;
  // background: #ffffff;
  background: rgba(255,255,255,0.5);
  width: 420px;
  margin-right: 8%;
  box-shadow:0px 0px 3px 3px rgb(82, 173, 226);
  margin-top: 100px;
  padding: 25px 25px 5px 25px;
  .el-input {
    height: 38px;
    input {
      height: 38px;
    }
  }
  .input-icon {
    height: 39px;
    width: 14px;
    margin-left: 2px;
  }
}
.login-tip {
  font-size: 13px;
  text-align: center;
  color: #bfbfbf;
}
.login-code {
  width: 33%;
  height: 38px;
  float: right;
  img {
    cursor: pointer;
    vertical-align: middle;
  }
}
.el-login-footer {
  height: 40px;
  line-height: 40px;
  position: fixed;
  bottom: 0;
  width: 100%;
  text-align: center;
  color: #fff;
  font-family: Arial;
  font-size: 12px;
  letter-spacing: 1px;
}
.login-code-img {
  height: 38px;
}
</style>
