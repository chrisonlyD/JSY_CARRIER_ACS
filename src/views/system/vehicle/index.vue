<template>
  <div class="app-container">

<!--顶部查询栏设置-->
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
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-plus"
          size="mini"
          @click="handleAdd"
          v-hasPermi="['system:vehicle:add']"
        >新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete"
          v-hasPermi="['system:vehicle:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport"
        >导入</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-download"
          size="mini"
          @click="handleExport"
          v-hasPermi="['system:vehicle:export']"
        >导出</el-button>
      </el-col>

      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="vehicleList" @selection-change="handleSelectionChange" :row-key="getrowkeys"  ref="table">
      <el-table-column type="selection" width="55" align="center"  :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" width="50px"/>
      <el-table-column label="载具NO" align="center" prop="vehicleCode" width="150px">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)" style="font-style:italic;text-decoration:underline;">{{ scope.row.vehicleCode }}</a>
        </template>
      </el-table-column>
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
<!--      <el-table-column label="所在单位" align="center" prop="customerCode" width="100px"/>-->
<!--      <el-table-column label="所在库位" align="center" prop="vehicleLocation" width="100px"/>-->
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

    <!-- -----------------------------------------------------------添加或修改载具主数据对话框 ------------------------------------------------->
      <el-dialog center :title="title" :visible.sync="open" label-width="45%" append-to-body align="center" :close-on-click-modal ="false" @close="cancel" @submit.native.prevent >
      <el-row>
        <el-col :span="24">
          <el-button type="primary" icon="el-icon-plus" size="mini" @click="submitForm">确定新增</el-button>
          <el-button type="primary" v-if= "vehicleOnlineFlag" icon="el-icon-delete" size="mini"  @click="handlevehicleOnline()" >载具上线</el-button>
          <el-button type="primary" v-if= "vehicleOfflineFlag" icon="el-icon-delete" size="mini"  @click="handlevehicleOffline()" >载具下线</el-button>
          <el-button type="primary" v-if= "deleteFlag" icon="el-icon-delete" size="mini"  @click="handleDelete1()" >删除</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>

      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row>
          <el-col :span="12">
            <el-form-item label="载具NO" prop="vehicleCode">
              <el-input v-model="form.vehicleCode" placeholder="请输入载具NO" :disabled="dis" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="物料NO" prop="materialCode">
              <el-select v-model="form.materialCode"   placeholder="请选择物料NO" style="width: 100%" filterable @change="handleSelectionChangeMaterialCode">
                <el-option
                  v-for="(item) in materialCodeList"
                  :label="item"
                  :key="item"
                  :value="item"
                ></el-option>
              </el-select>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="载具名称" prop="materialName">
              <el-input v-model="form.materialName" placeholder="请输入载具名称" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载具-长" prop="materialLength">
              <el-input v-model="form.materialLength" placeholder="请输入载具长度" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item label="载具-宽" prop="materialWidth">
              <el-input v-model="form.materialWidth" placeholder="请输入载具宽度" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="载具-高" prop="materialHeight">
              <el-input v-model="form.materialHeight" placeholder="请输入载具高度"/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="12">
            <el-form-item  label="上线时间" prop="onlineTime">
              <el-date-picker clearable
                              style="width: 100%"
                              v-model="form.onlineTime"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择上线时间">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="企业名称" prop="customerCode" v-if= "deleteFlag" >
              <el-select v-model="form.customerCode" clearable placeholder="请选择企业" filterable style="width:300px">
                <el-option v-for="(item) in customerList" :label="item" :key="item" :value="item"></el-option>
              </el-select>

            </el-form-item>
          </el-col>
        </el-row>
        <el-row>
          <el-col :span="24">
            <el-form-item label="备注" prop="remark">
              <el-input v-model="form.remark" type="text" placeholder="请输入内容" />
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <div slot="footer" class="dialog-footer">
      </div>
    </el-dialog>
     <!-- 载具导入导入对话框 -->
     <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
        :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <div class="el-upload__tip" slot="tip">
            <el-checkbox v-model="upload.updateSupport" checked onclick="return false" /> 是否更新已经存在的数据
          </div>
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link type="primary" :underline="false" style="font-size:12px;vertical-align: baseline;"
            @click="importTemplate">下载模板</el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitFileForm">确 定</el-button>
        <el-button @click="uploadOpen">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { listVehicle, getVehicle, delVehicle, addVehicle, updateVehicle,vehicleOnline,vehicleOffline } from "@/api/system/vehicle";
import { listMaterial, vehicleGetMaterial } from '@/api/system/material'
import {  getCustomerCodeSelect,} from "@/api/system/sale/demand";
import Treeselect from "@riophae/vue-treeselect";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import index from "watch-size";
import { getToken } from "@/utils/auth";
export default {
  name: "Vehicle",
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
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.dis = false;
      this.open = true;
      this.title = "添加载具主数据";
      // listMaterial(this.queryParamsMaterial).then(response => {
      //   this.materialCodeList = [];
      //   this.materialList = response.rows;
      //   this.form.onlineTime = this.getNowTime();
      //   for (let i = 0; i < response.rows.length; i++) {
      //     this.materialCodeList.push(response.rows[i].materialCode + '(' +response.rows[i].materialName + ')');
      //   }
      // });
      vehicleGetMaterial().then(res =>{
        this.materialCodeList = [];
        this.form.onlineTime = this.getNowTime();
        for (let i = 0; i < res.data.length; i++) {
          this.materialCodeList.push(res.data[i].materialCode + '(' +res.data[i].materialName + ')');
        }
      });

    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      this.dis = true;
      this.deleteFlag = true;
      const id = row.id || this.ids
      this.currentDataId = id;
      getVehicle(id).then(response => {
        this.form = response.data;
        this.form.materialName = response.data.tbMaterial.materialName;
        this.form.materialLength = response.data.tbMaterial.materialLength;
        this.form.materialWidth = response.data.tbMaterial.materialWidth;
        this.form.materialHeight = response.data.tbMaterial.materialHeight;
        this.form.materialCode = this.form.materialCode + "(" +this.form.materialName + ")";
        if(response.data.customerName!=null){
          this.form.customerCode = "("+response.data.customerCode+")"+response.data.customerName;
        }

        if (this.form.status == 0){
          this.vehicleOfflineFlag = true;
        }else {
          this.vehicleOnlineFlag = true;
        }
        this.open = true;
        this.title = "修改载具主数据";
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            this.form.status = 0;
            let index= null;
            for(var i=0;i<this.form.materialCode.length;i++){
              if(this.form.materialCode[i] =='('){
                index=i;
              }
            }
            this.form.materialCode = this.form.materialCode.slice(0,index);

            let cc=  this.form.customerCode.indexOf("(")
            if(cc != -1){
              let index1= null;
            for(var j=0;j<this.form.customerCode.length;j++){
              if(this.form.customerCode[j] ==')'){
                index1=j;
              }
            }
            this.form.customerCode = this.form.customerCode.slice(1,index1);
            }

            updateVehicle(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.deleteFlag = false;
              this.getList();
            });
          } else {
            if (this.vehicleCodeList!=null){
              for (let i = 0; i < this.vehicleCodeList.length; i++) {
                if (this.form.vehicleCode == this.vehicleCodeList[i]){
                  this.$modal.msgError("操作失败！载具NO已存在");
                  return ;
                }
              }
            }
            let index= null;
            for(var i=0;i<this.form.materialCode.length;i++){
              if(this.form.materialCode[i] =='('){
                index=i;
              }
            }
            this.form.materialCode = this.form.materialCode.slice(0,index);
            this.form.syncStatus="0";
            addVehicle(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.deleteFlag = false;
              this.getList();
            });
          }
        }
      });
    },
    updateDa() {
      this.$forceUpdate()
    },
    /** 批量删除按钮操作 */
    handleDelete(row) {
      if (row.id != null) {
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确认删除？').then(function() {
        return delVehicle(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {
      });
    },

    /** 单个删除按钮操作 */
    handleDelete1(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认删除？').then(function() {
        return delVehicle(ids);
        this.deleteFlag = false;
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.open = false;
        this.deleteFlag = false;
      }).catch(() => {
      });
    },

    /** 载具上线按钮操作 */
    handlevehicleOnline(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认上线？').then(function() {
        return vehicleOnline(ids);
        this.deleteFlag = false;
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
        this.open = false;
        this.deleteFlag = false;
        this.vehicleOfflineFlag =false;
      }).catch(() => {
      });
    },
    /** 载具下线按钮操作 */
    handlevehicleOffline(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认下线？').then(function() {
        return vehicleOffline(ids);
        this.deleteFlag = false;
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("操作成功");
        this.open = false;
        this.deleteFlag = false;
        this.vehicleOnlineFlag = false;
      }).catch(() => {
      });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/vehicle/export', {
        ...this.queryParams
      }, `Vehicle_${new Date().getTime()}.xlsx`)
    },

    //通过materialCode查询表格数据
    handleSelectionChangeMaterialCode(item) {
      let index= null;
      for(var i=0;i<item.length;i++){
        if(item[i] =='('){
          index=i;
        }
      }
      const code = item.slice(0,index);
      for (let i = 0; i < this.materialList.length; i++) {
        if (this.materialList[i].materialCode == code) {
          this.$set(this.form,  'materialLength',  this.materialList[i].materialLength)
          this.$set(this.form,  'materialWidth',  this.materialList[i].materialWidth)
          this.$set(this.form,  'materialHeight',  this.materialList[i].materialHeight)
          this.$set(this.form,  'materialName',  this.materialList[i].materialName)

        }
      }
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
    },

     /** 导入按钮操作 */
     handleImport() {
      this.upload.title = "载具数据导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    importTemplate() {
      this.download('system/vehicle/importTemplate', {
      }, `Vehicle_${new Date().getTime()}.xlsx`)
    },
    // 文件上传中处理
    handleFileUploadProgress(event, file, fileList) {
      this.upload.isUploading = true;
    },
    // 文件上传成功处理
    handleFileSuccess(response, file, fileList) {
      this.upload.open = false;
      this.upload.isUploading = false;
      this.$refs.upload.clearFiles();
      this.$alert("<div style='overflow: auto;overflow-x: hidden;max-height: 70vh;padding: 10px 20px 0;'>" + response.msg + "</div>", "导入结果", { dangerouslyUseHTMLString: true });
      this.getList();
    },
    // 提交上传文件
    submitFileForm() {
      this.$refs.upload.submit();
    },
    //取消清除文件
    uploadOpen(){
      this.upload.open = false;
      this.$refs.upload.clearFiles();
    }
  }
};
</script>
