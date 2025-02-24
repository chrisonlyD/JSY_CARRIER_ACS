<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">

      <el-form-item label="载具NO" prop="vehicleCode">
        <el-input
          v-model="queryParams.vehicleCode"
          placeholder="请输入载具NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="物料NO" prop="materialCode">
        <el-input
          v-model="queryParams.materialCode"
          placeholder="请输入物料NO"
          clearable
          @keyup.enter.native="handleQuery"
        />
      </el-form-item>
      <el-form-item label="启用状态" prop="status">
        <el-select v-model="queryParams.status" placeholder="请选择启用状态" clearable>
          <el-option
            v-for="dict in dict.type.tb_vehicle_status"
            :key="dict.value"
            :label="dict.label"
            :value="dict.value"
          />
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['system:vehicle:export']"
        >导出</el-button>
      </el-form-item>
    </el-form>

    <el-table v-loading="loading" :data="vehicleList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="55" align="center"  :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" width="50px"/>
      <el-table-column label="载具NO" align="center" prop="vehicleCode" width="150px"></el-table-column>
      <el-table-column label="物料NO" align="center" prop="materialCode" width="150px"/>
      <el-table-column label="载具名称" align="center" prop="tbMaterial.materialName" min-width="250px"/>
      <el-table-column label="载具-长" align="center" prop="tbMaterial.materialLength" width="80px"/>
      <el-table-column label="载具-宽" align="center" prop="tbMaterial.materialWidth" width="80px" />
      <el-table-column label="载具-高" align="center" prop="tbMaterial.materialHeight" width="80px"/>
      <el-table-column label="上线时间" align="center" prop="onlineTime" width="100px">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.onlineTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="下线时间" align="center" prop="offlineTime" width="100px">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.offlineTime, '{y}-{m}-{d}') }}</span>
        </template>
      </el-table-column>
      <el-table-column label="所在单位" align="center" prop="customerCode" width="100px"/>
      <el-table-column label="所在库位" align="center" prop="vehicleLocation" width="100px"/>
      <el-table-column label="备注" align="center" prop="remark" width="100px"/>
      <el-table-column label="状态" align="center" prop="status" width="100px" fixed="right">
        <template slot-scope="scope">
          <dict-tag :options="dict.type.tb_vehicle_status" :value="scope.row.status"/>
        </template>
      </el-table-column>
      <el-table-column label="操作时间" align="center" prop="createTime" width="180px" fixed="right"/>
    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />

  </div>
</template>

<script>
import { listVehicle, getVehicle, delVehicle, addVehicle, updateVehicle,vehicleOnline,vehicleOffline } from "@/api/system/vehicle";
import { listMaterial } from '@/api/system/material'
import {  getCustomerCodeSelect,} from "@/api/system/sale/demand";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import index from "watch-size";
import { getToken } from "@/utils/auth";
export default {
  name: "VehicleQuery",
  dicts: ['tb_vehicle_status'],
  data() {
    return {
      dis:false,
      // 查询企业NO下拉框
      customerList: [],
      // 遮罩层
      loading: true,
      //删除按钮是否显示
      deleteFlag:false,
      //上线按钮是否显示
      vehicleOnlineFlag:false,
      //下线按钮是否显示
      vehicleOfflineFlag:false,
      //载具code列表
      vehicleCodeList:[],
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 载具主数据表格数据
      vehicleList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      //点击修改时获取本条数据ID
      currentDataId:null,
      //物料codelist
      materialCodeList:[],
      //物料materiallist
      materialList:[],
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        materialCode: null,
        vehicleCode: null,
        status: null
      },
      // 查询物料参数
      queryParamsMaterial: {
        materialType: '78',
      },
      // 表单参数
      form: {
        materialName:'',
        materialLength:'',
        materialHeight:'',
        materialWidth:'',
      },
      upload: {
        // 是否显示弹出层（用户导入）
        open: false,
        // 弹出层标题（用户导入）
        title: "",
        // 是否禁用上传
        isUploading: false,
        // 是否更新已经存在的用户数据
        updateSupport: 0,
        // 设置上传的请求头部
        headers: { Authorization: "Bearer " + getToken() },
        // 上传的地址
        url: process.env.VUE_APP_BASE_API + "/system/vehicle/importData"
      },
      // 表单校验
      rules: {
        vehicleCode: [
          { required: true, message: "载具NO不能为空", trigger: "blur" }
        ],
        materialCode  : [
          { required: true, message: "请选择物料NO", trigger: "blur" }
        ],
        materialName : [
          { required: true, message: "载具名称不能为空", trigger: "blur" }
        ],
        onlineTime: [
          { required: true, message: "上线时间不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
    this.getCustomerList();
  },
  methods: {
    getrowkeys(row) {
    return row.id
  },
  /** 查询载具主数据列表 */
  getList() {
      this.loading = true;
      listVehicle(this.queryParams).then(response => {

        this.vehicleList = response.rows;
        if (response.rows != null){
          for (let i = 0; i <response.rows.length; i++) {
            this.vehicleCodeList.push(response.rows[i].vehicleCode);
            if(response.rows[i].customerName !=null){
              this.vehicleList[i].customerCode="("+response.rows[i].customerCode+")"+response.rows[i].customerName;
            }

          }
        }
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.deleteFlag = false;
      this.vehicleOnlineFlag = false;
      this.vehicleOfflineFlag = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        materialCode: null,
        vehicleCode: null,
        onlineTime: null,
        offlineTime: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        syncStatus:null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    updateDa() {
      this.$forceUpdate()
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/vehicle/export', {
        ...this.queryParams
      }, `Vehicle_${new Date().getTime()}.xlsx`)
    },
    /** 查询企业No下拉拉列表*/
    getCustomerList() {
      this.form.customerId = null;
      this.form.customerCode = null;
      getCustomerCodeSelect(this.form).then(response => {
        for (let i = 0; i < response.data.length; i++) {
          this.customerList.push("(" + response.data[i].customerCode + ")" + response.data[i].customerName);
        }

      });
    },
    //获取当前时间
    getNowTime() {
      var date = new Date();
      //年 getFullYear()：四位数字返回年份
      var year = date.getFullYear();  //getFullYear()代替getYear()
      //月 getMonth()：0 ~ 11
      var month = date.getMonth() + 1;
      //日 getDate()：(1 ~ 31)
      var day = date.getDate();
      //时 getHours()：(0 ~ 23)
      var hour = date.getHours();
      //分 getMinutes()： (0 ~ 59)
      var minute = date.getMinutes();
      //秒 getSeconds()：(0 ~ 59)
      var second = date.getSeconds();

      var time =  year + '-' + this.addZero(month) + '-' + this.addZero(day) + ' ' + this.addZero(hour) + ':' + this.addZero(minute) + ':' + this.addZero(second);
      return time;
    },
    addZero(s) {
      return s < 10 ? ('0' + s) : s;
    }

  }
};
</script>
