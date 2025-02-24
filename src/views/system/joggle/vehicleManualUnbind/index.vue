<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="到货单号" prop="arrivalCode">
        <el-input
          v-model="queryParams.arrivalCode"
          placeholder="请输入到货单号"
          @keyup.enter.native="handleQuery"
          clearable
        />
      </el-form-item>
      <el-form-item label="托盘号" prop="vehicleCode">
        <el-input
          v-model="queryParams.vehicleCode"
          placeholder="请输入托盘号"
          @keyup.enter.native="handleQuery"
          clearable
        />
      </el-form-item>
      <el-form-item label="状态:">
        <el-select  v-model="queryParams.status" clearable placeholder="请选择状态">
          <el-option label="未同步" value="0"></el-option>
          <el-option label="已同步" value="1"></el-option>
        </el-select>
      </el-form-item>


      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>
    <el-row :gutter="100" class="mb8">
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-success"
          size="mini"
          @click="submitForm"
          :disabled="multiple"
        >批量同步到SRM</el-button>
      </el-col>

      <el-col :span="10">
        <el-form size="small" :inline="true">
          <el-form-item>
            <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport">导入</el-button>
          </el-form-item>
          <el-form-item>
            <el-input v-model="addMaterialCode" placeholder="请输入物料号" style="width:140px" clearable />
          </el-form-item>
          <el-form-item>
            <el-input v-model="newPalletCode" placeholder="请输入同步托盘号" clearable />
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="el-icon-plus" size="mini" :loading="addLoadFlag" @click="addPallet" >新增同步托盘号</el-button>
          </el-form-item>
        </el-form>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>

    </el-row>
    <el-table ref="table" v-loading="loading" :data="vehicleArrivalList" @selection-change="handleSelectionChange">
      <el-table-column type="selection" width="55" align="center"/>
      <el-table-column label="托盘号" align="center" prop="vehicleCode"/>
      <el-table-column label="物料号" align="center" prop="materialCode"/>
      <el-table-column label="物料名称" align="center" prop="materialName"/>
      <el-table-column label="到货单号" align="center" prop="arrivalCode"/>
      <el-table-column label="状态" align="center" prop="status">
        <template slot-scope="{ row }">
          <el-tag :type="row.status == 0 ? 'warning' : 'success'">{{ row.status == 0 ? '未同步' : '已同步' }}</el-tag>
        </template>
      </el-table-column>
      <el-table-column label="时间" align="center" prop="createTime" width="180"></el-table-column>

    </el-table>

    <pagination
      v-show="total>0"
      :total="total"
      :page.sync="queryParams.pageNum"
      :limit.sync="queryParams.pageSize"
      @pagination="getList"
    />


    <!-- 同步SRM的载具数据导入对话框 -->
    <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
                 :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading"
                 :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <div class="el-upload__tip" slot="tip">
            <el-checkbox v-model="upload.updateSupport" /> 是否更新已经存在的数据
          </div>
          <span>仅允许导入xls、xlsx格式文件。</span>
          <el-link type="primary" :underline="false" style="font-size:12px;vertical-align: baseline;"
                   @click="exportTemplate">下载模板</el-link>
        </div>
      </el-upload>
      <div slot="footer" class="dialog-footer">
        <el-button type="primary" @click="submitFileForm">确 定</el-button>
        <el-button @click="cancelFiles">取 消</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import {addPalletToVehicleManualUnbind, listVehicleManualUnbind, manualUnbindPalletSyncToSrm} from "@/api/system/vehicleManualUnbind";
import {add} from "script-ext-html-webpack-plugin/lib/custom-attributes";
import { getToken } from "@/utils/auth";


export default {
  name: "VehicleManualUnbind",
  data() {
    return {
      /////////////////////
      //新增变量wangc
      addMaterialCode: '',
      newPalletCode: '',
      addLoadFlag: false,
      /////////////////////
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      receivedPallets: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      // 到货绑定托盘表格数据
      vehicleArrivalList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        arrivalCode: '',
        vehicleCode: '',
        status: null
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
        url: process.env.VUE_APP_BASE_API + "/system/vehicleManualUnbind/importData"
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {}
    };
  },
  created() {
    this.getList();
  },
  methods: {
    add,
    /** 查询到货绑定托盘列表 */
    getList() {
      this.loading = true;
      listVehicleManualUnbind(this.queryParams).then(response => {
        this.vehicleArrivalList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        arrivalCode: null,
        vehicleCode: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.resetForm("queryForm");
      this.handleQuery();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.receivedPallets = selection.map(item => ({
        palletCode: item.vehicleCode,
        status: item.status,
        palletStatus: item.status
      }))
      this.single = selection.length !== 1
      this.multiple = !selection.length
    },
    addPallet(){
      this.addLoadFlag = true;
      let pallet = this.newPalletCode.trim();
      let materialCode = this.addMaterialCode.trim();
      if(materialCode==="" || materialCode===null || typeof(materialCode)===undefined){
        this.$message.error("请输入物料号");
        this.addLoadFlag = false;
        return ;
      }
      if(pallet==="" || pallet===null || typeof(pallet)===undefined){
        this.$message.error("请输入同步托盘号");
        this.addLoadFlag = false;
      }else{
        if(this.newPalletCode){
          let receivedPalletList = [];
          let pallet = {
            vehicleCode:this.newPalletCode,
            materialCode:this.addMaterialCode,
            status:0
          };
          receivedPalletList.push(pallet);
          addPalletToVehicleManualUnbind(receivedPalletList).then(response => {
            if(response.data.status === 0){
              this.$modal.msgSuccess(response.data.msg);
              this.getList();
            }else if(response.data.status === 1){
              this.$message.error(response.data.msg)
            }
            this.addLoadFlag = false;
          }).catch(() => {
            this.$message.error("操作失败")
            this.addLoadFlag = false;
          });
        }
      }
    },

    /** 提交按钮 */
    submitForm() {
      this.$modal.confirm('是否确认', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      })
      .then(() => {
        let list = this.receivedPallets;
        for(let t=0;t<list.length;t++){
          let curr_vehicle = list[t].palletCode;
          let status = list[t].status;
          if(status === "1"){
            this.$message.error(curr_vehicle+"已同步");
            return ;
          }
        }

        manualUnbindPalletSyncToSrm(this.receivedPallets).then(response => {
            if(response.data.status === 0){
              this.$modal.msgSuccess(response.data.msg);
              this.getList();
            }else if(response.data.status === 1){
              this.$message.error(response.data.msg)
            }
            this.$nextTick(()=>{
              this.$refs.table.clearSelection(); //清除之前的选中状态
            })
          });
        }).catch(() => {
      });

    },





    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "解绑托盘数据导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    exportTemplate() {
      this.download('system/vehicleManualUnbind/exportTemplate', {
      }, `VehicleUnbind_${new Date().getTime()}.xlsx`)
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
    cancelFiles(){
      this.upload.open = false;
      this.$refs.upload.clearFiles();
    }
  }
};
</script>
