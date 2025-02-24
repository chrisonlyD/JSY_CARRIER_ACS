<template>
  <div class="app-container">
    <el-form :model="queryParams" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="编号/名称" prop="packingMaterialFinishedCode" label-width="80px">
        <el-input v-model="queryParams.packingMaterialFinishedCode" placeholder="请输入包材成品编号/包材成品名称描述" clearable
          @keyup.enter.native="handleQuery" />
      </el-form-item>
      <el-form-item label="制单时间">
        <el-date-picker v-model="dateRange" style="width: 240px" value-format="yyyy-MM-dd" type="daterange"
          range-separator="-" start-placeholder="开始日期" end-placeholder="结束日期"></el-date-picker>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
    </el-form>

    <el-row :gutter="10" class="mb8">
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-plus" size="mini" @click="handleAdd"
          v-hasPermi="['packing:packingFinished:query']">新增</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button
          type="primary"
          plain
          icon="el-icon-delete"
          size="mini"
          :disabled="multiple"
          @click="handleDelete1"
          v-hasPermi="['packing:packingFinished:remove']"
        >删除</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-upload2" size="mini" @click="handleImport"
        >导入</el-button>
      </el-col>
      <el-col :span="1.5">
        <el-button type="primary" plain icon="el-icon-download" size="mini" @click="handleExport"
                   v-hasPermi="['packing:packingFinished:export']">导出</el-button>
      </el-col>
      <right-toolbar :showSearch.sync="showSearch" @queryTable="getList"></right-toolbar>
    </el-row>

    <el-table v-loading="loading" :data="finishedList" @selection-change="handleSelectionChange" :row-key="getrowkeys1"  ref="table1">
      <el-table-column type="selection" width="55" align="center"  :reserve-selection="true"/>
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="包材成品NO" align="center" prop="packingMaterialFinishedCode" width="180">
        <template slot-scope="scope">
          <a href="javascript:void(0);" @click="handleUpdate(scope.row)"
            style="font-style:italic;text-decoration:underline;">{{ scope.row.packingMaterialFinishedCode }}</a>
        </template>
      </el-table-column>
      <el-table-column label="包材成品名称描述" align="center" prop="tbPackingMaterialFinishedName" min-width="500px"/>
      <el-table-column label="描述" align="center" prop="finishedDesc" width="220"/>
      <el-table-column label="制单人" align="center" prop="createBy" width="100"/>
      <el-table-column label="制单时间" align="center" prop="createTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime) }}</span>
        </template>
      </el-table-column>
      <el-table-column label="修改时间" align="center" prop="updateTime" width="180">
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.updateTime) }}</span>
        </template>
      </el-table-column>
    </el-table>

    <pagination v-show="total > 0" :total="total" :page.sync="queryParams.pageNum" :limit.sync="queryParams.pageSize"
      @pagination="getList" />
    <!-- 添加或修改包材成品对话框 -->
    <el-dialog center :title="title" :visible.sync="open" width="70%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancel" @submit.native.prevent>
      <el-row>
        <el-col :span="24">
          <el-button v-if="addFlag" type="primary" icon="el-icon-plus" size="mini" @click="submitForm">生成包材成品</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-edit" size="mini" @click="submitForm">保存修改</el-button>
          <el-button v-if="showFlag" type="primary" icon="el-icon-delete" size="mini"
            @click="handleDelete()">删除</el-button>
          <el-button type="primary" icon="el-icon-printer" size="mini" disabled key="a">打印</el-button>
          <el-button type="primary" size="mini" icon="el-icon-download" disabled>数据导出</el-button>
          <el-button type="primary" icon="el-icon-close" size="mini" @click="cancel">关闭</el-button>
          <el-divider style="margin: 0px;"></el-divider>
        </el-col>
      </el-row>
      <el-form ref="form" :model="form" :rules="rules" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="包材成品NO" prop="packingMaterialFinishedCode">
              <el-input v-model="form.packingMaterialFinishedCode" :disabled="dis" placeholder="请输入包材成品NO" style="width:100%" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="包材成品名称描述" prop="tbPackingMaterialFinishedName">
              <el-input v-model="form.tbPackingMaterialFinishedName" placeholder="请输入包材成品名称描述" style="width:100%" />
            </el-form-item>
          </el-col>

        </el-row>
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="操作时间" prop="createTime">
              <el-input v-model="form.createTime" placeholder="操作时间" style="width:100%" disabled />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="描述" prop="finishedDesc">
              <el-input v-model="form.finishedDesc" placeholder="请输入描述" style="width:100%" />
            </el-form-item>
          </el-col>
        </el-row>
        <el-row style="margin-bottom: 10px;">
          <el-col :span="24">
            <el-button type="primary" icon="el-icon-circle-plus-outline" size="mini"
              @click="handleAddAssembly">添加包材</el-button>
            <el-button type="primary" icon="el-icon-remove-outline" size="mini" @click="handleDelete2()"
              :disabled="multiple2">删除包材</el-button>
            <!-- <el-divider style="margin: 0px;"></el-divider> -->
          </el-col>
        </el-row>
        <el-table border :data="form.addAssemblyList" v-loading="loadingDetail" height="300" @selection-change="handAssembly2">
          <el-table-column type="selection" label="序号" width="60" align="center" />
          <el-table-column label="包材组件NO" align="center" key="packingMaterialAssemblyCode"
            prop="packingMaterialAssemblyCode" :show-overflow-tooltip="true" width="120px" />
          <el-table-column label="包材组件名称描述" align="center" key="packingMaterialAssemblyName"
            prop="packingMaterialAssemblyName" :show-overflow-tooltip="true" />
          <el-table-column label="组件数量" align="center" key="assemblyNum" prop="assemblyNum"
                           :show-overflow-tooltip="true" width="50" />
          <el-table-column label="单位编号" align="center" key="packingUnitCode" prop="packingUnitCode"
                           :show-overflow-tooltip="true" width="50" />
          <el-table-column label="单位名称" align="center" key="packingUnitName" prop="packingUnitName"
            :show-overflow-tooltip="true" width="50" />
          <el-table-column label="每托包装件数(max)" align="center" key="maxPackingNum" prop="maxPackingNum"
            :show-overflow-tooltip="true" width="100" />
          <el-table-column label="单层/单箱数量" align="center" key="perQuantity" prop="perQuantity"
            :show-overflow-tooltip="true" width="65" />
          <el-table-column label="层数/箱数" align="center" key="packingNum" prop="packingNum" :show-overflow-tooltip="true"
            width="51" />
          <el-table-column label="包装数量" align="center" key="packingQuantity" prop="packingQuantity"
            :show-overflow-tooltip="true" width="75" />
          <el-table-column label="载具满载长" align="center" prop="stowageFullLength"  width="65"/>
          <el-table-column label="载具满载宽" align="center" prop="stowageFullWidth"  width="65"/>
          <el-table-column label="载具满载高" align="center" prop="stowageFullHeight"  width="65"/>
          <el-table-column label="整托数量" align="center" prop="stowageNumber"  width="65"/>
        </el-table>
      </el-form>
    </el-dialog>
    <!-- 新增页面添加物料按钮弹出框 -->
    <el-dialog center :title="titleAssembly" :visible.sync="openAssembly" width="70%" append-to-body align="center"
      :close-on-click-modal="false" @close="cancelAssembly" @submit.native.prevent>
      <el-form :model="queryParamsAssembly" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormAssembly" size="mini" icon="el-icon-circle-check"
            :disabled="multiple1">确 定 </el-button>
        </el-form-item>
        <el-form-item label="编号/名称" prop="packingMaterialAssemblyCode" label-width="80px">
        <el-input v-model="queryParamsAssembly.packingMaterialAssemblyCode" placeholder="请输入包材组件编号/名称描述" clearable
          @keyup.enter.native="handleQueryAssembly" />
      </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryAssembly">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryAssembly">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table border :data="addAssemblyList1" v-loading="loadingTable" height="480" @selection-change="handAssembly" :row-key="getrowkeys"  ref="table">
          <el-table-column type="selection" label="序号" width="60" align="center" :reserve-selection="true"/>
          <el-table-column label="包材组件NO" align="center" key="packingMaterialAssemblyCode"
            prop="packingMaterialAssemblyCode" :show-overflow-tooltip="true" width="120px" />
          <el-table-column label="包材组件名称描述" align="center" key="packingMaterialAssemblyName"
            prop="packingMaterialAssemblyName" :show-overflow-tooltip="true" />
          <el-table-column label="组件数量" align="center" key="assemblyNum" prop="assemblyNum"
                         :show-overflow-tooltip="true" width="50" />
          <el-table-column label="单位编号" align="center" key="packingUnitCode" prop="packingUnitCode"
            :show-overflow-tooltip="true" width="50" />
          <el-table-column label="单位名称" align="center" key="packingUnitName" prop="packingUnitName"
            :show-overflow-tooltip="true" width="50" />
          <el-table-column label="每托包装件数(max)" align="center" key="maxPackingNum" prop="maxPackingNum"
            :show-overflow-tooltip="true" width="100" />
          <el-table-column label="单层/单箱数量" align="center" key="perQuantity" prop="perQuantity"
            :show-overflow-tooltip="true" width="65" />
          <el-table-column label="层数/箱数" align="center" key="packingNum" prop="packingNum" :show-overflow-tooltip="true"
            width="51" />
          <el-table-column label="包装数量" align="center" key="packingQuantity" prop="packingQuantity"
            :show-overflow-tooltip="true" width="75" />
          <el-table-column label="载具满载长" align="center" prop="stowageFullLength"  width="65"/>
          <el-table-column label="载具满载宽" align="center" prop="stowageFullWidth"  width="65"/>
          <el-table-column label="载具满载高" align="center" prop="stowageFullHeight"  width="65"/>
          <el-table-column label="整托数量" align="center" prop="stowageNumber"  width="65"/>
        </el-table>
      <pagination v-show="totalAssembly > 0" :total="totalAssembly" :page.sync="queryParamsAssembly.pageNum"
        :limit.sync="queryParamsAssembly.pageSize" @pagination="handleSelectionChangeAssembly" />
    </el-dialog>
     <!-- 成品导入框 -->
     <el-dialog :title="upload.title" :visible.sync="upload.open" width="400px" append-to-body>
      <el-upload ref="upload" :limit="1" accept=".xlsx, .xls" :headers="upload.headers"
        :action="upload.url + '?updateSupport=' + upload.updateSupport" :disabled="upload.isUploading"
        :on-progress="handleFileUploadProgress" :on-success="handleFileSuccess" :auto-upload="false" drag>
        <i class="el-icon-upload"></i>
        <div class="el-upload__text">将文件拖到此处，或<em>点击上传</em></div>
        <div class="el-upload__tip text-center" slot="tip">
          <!-- <div class="el-upload__tip" slot="tip">
            <el-checkbox v-model="upload.updateSupport" /> 是否更新已经存在的客户数据
          </div> -->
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
import { listFinished,addFinished,getFinished,updateFinished,delFinished} from "@/api/system/packing/finished";
import {SelectionChangeAssembly,stowageList} from "@/api/system/packing/assembly";
import "@riophae/vue-treeselect/dist/vue-treeselect.css";
import { getToken } from "@/utils/auth";
export default {
  name: "Finished",
  data() {
    return {
      dis:false,
      addAssemblyList1:[],
      addFlag: false,
      showFlag: false,
      dateRange: [],
      currentDataId: null,
      // 遮罩层
      loading: true,
      loadingDetail: true,
      loadingTable: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 非多个禁用
      multiple1: true,
      // 非多个禁用
      multiple2: true,
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      totalAssembly:0,
      // 是否显示新增页面添加包材弹出层
      openAssembly: false,
      // 新增页面添加包材弹出层标题
      titleAssembly: "",
      // 包材成品表格数据
      finishedList: [],
      // 弹出层标题
      title: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        dateRange: [],
        pageNum: 1,
        pageSize: 10,
        packingMaterialFinishedCode: null,
        tbPackingMaterialFinishedName: null,
        finishedDesc: null,
        status: null,
        companyId: null
      },
       //新增页面添加组件弹出框参数
       queryParamsAssembly:{
        pageNum: 1,
        pageSize: 10,
        packingMaterialAssemblyCode: null,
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
        url: process.env.VUE_APP_BASE_API + "/system/packing/finished/importData"
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        packingMaterialFinishedCode: [
          { required: true, message: "包材成品NO不能为空", trigger: "blur" }
        ],
        tbPackingMaterialFinishedName: [
          { required: true, message: "包材成品名称描述不能为空", trigger: "blur" }
        ],
      }
    };
  },
  created() {
    this.getList();
  },
  methods: {
    getrowkeys(row) {
    return row.id
},
getrowkeys1(row) {
    return row.id
},
    /** 查询包材成品列表 */
    getList() {
      this.loading = true;
      listFinished(this.addDateRange(this.queryParams, this.dateRange)).then(response => {
        this.finishedList = response.rows;
        this.total = response.total;
        this.loading = false;
      });
    },
    // 取消按钮
    cancel() {
      this.open = false;
      this.reset();
    },
    cancelAssembly() {
      this.openAssembly = false;
      this.queryParamsAssembly.packingMaterialAssemblyCode = "";
      this.queryParamsAssembly.pageNum = 1;

    },
    // 表单重置
    reset() {
      this.form = {
        id: null,
        packingMaterialFinishedCode: null,
        tbPackingMaterialFinishedName: null,
        finishedDesc: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        addAssemblyList:[],
        multipleSelection:[],
        multipleSelection2:[]
      };
      this.resetForm("form");
    },
    /** 搜索按钮操作 */
    handleQuery() {
      this.queryParams.pageNum = 1;
      this.getList();
      this.$nextTick(()=>{
        this.$refs.table1.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置按钮操作 */
    resetQuery() {
      this.dateRange = [];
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
      this.dis = false;
      this.addFlag = true;
      this.showFlag = false;
      this.reset();
      this.open = true;
      this.title = "添加包材成品";
      this.form.createTime = this.getNowTime();
      this.loadingDetail = true;
      this.loadingDetail = false;
    },

    /** 修改按钮操作 */
    handleUpdate(row) {
      this.dis = true;
      this.addFlag = false;
      this.showFlag = true;
      this.reset();
      const id = row.id || this.ids
      this.currentDataId = id;
      getFinished(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改包材成品";
        this.form.createTime = this.getNowTime();
        this.loadingDetail = true;
        this.form.addAssemblyList = response.data.tbPackingAssemblyList;
        this.loadingDetail = false;
      });
    },

    //新增页面添加包材操作按钮
    handleAddAssembly() {
      this.openAssembly = true;
      this.titleAssembly = "添加包材组件";
      this.handleSelectionChangeAssembly();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    // 查询新增页面添加包材按钮表格中的数据
    handleSelectionChangeAssembly() {
      var ids = [];
      for (var i = 0; i < this.form.addAssemblyList.length; i++) {
        ids.push(this.form.addAssemblyList[i].id)
      }
      this.queryParamsAssembly.ids = ids + '';
      this.loadingTable = true;
      stowageList(this.queryParamsAssembly).then(response => {
        this.addAssemblyList1 = response.rows;
        this.totalAssembly = response.total;
        this.loadingTable = false;

      });
    },
    //查询新增页面添加物料按钮表格搜索
    handleQueryAssembly() {
      this.queryParamsAssembly.pageNum = 1;
      this.handleSelectionChangeAssembly();
      this.$nextTick(()=>{
        this.$refs.table.clearSelection(); //清除之前的选中状态
      })
    },
    /** 重置新增页面添加物料按钮表格 */
    resetQueryAssembly() {
      this.queryParamsAssembly.packingMaterialAssemblyCode = "";
      this.handleQueryAssembly();
    },
    //新增页面添加物料按钮表格数据多选框状态改变
    handAssembly(selection) {
      this.form.multipleSelection = selection;
       this.multiple1 = !selection.length
    },
     //新增页面表格数据多选框内容
     handAssembly2(selection) {
      this.form.multipleSelection2 = selection;
      this.multiple2 = !selection.length
    },
     /** 新增页面添加物料按钮表格确定按钮 */
     submitFormAssembly() {
       for(var i = 0; i<this.form.multipleSelection.length;i++){
        this.form.addAssemblyList.push(this.form.multipleSelection[i]);
       }
        this.$modal.msgSuccess("添加物料成功");
        this.queryParamsAssembly.packingMaterialAssemblyCode = "";
        this.queryParamsAssembly.pageNum = 1;
        this.form.multipleSelection=[];
        this.openAssembly= false;

    },
    /** 新增页面表格删除按钮操作 */
    handleDelete2() {
      this.loadingDetail = true;
      var newArr = this.form.addAssemblyList.filter((v) => this.form.multipleSelection2.every((val) => val.packingMaterialAssemblyCode != v.packingMaterialAssemblyCode));
      // this.$modal.msgSuccess("删除成功");
      if(newArr==null || newArr.length == 0 || typeof(newArr) == "undefined"){
        this.$modal.msgWarning("组件数据不能为空");
        this.loadingDetail = false;
        return;
      }
      this.form.addAssemblyList = newArr;
      this.loadingDetail = false;
    },
    //验证新增页面弹出库表格数据完整性
    validateTableData2() {
      if (this.form.addAssemblyList.length == 0) {
        this.$modal.msgError("不能没有包材组件数据");
        return false;
      }
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            if(this.form.addAssemblyList==null || this.form.addAssemblyList.length == 0 || typeof(this.form.addAssemblyList) == "undefined"){
              this.$modal.msgWarning("组件数据不能为空");
              return;
            }
            if(this.validateTableData2()){
              return;
            }
            updateFinished(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });
          } else {
            if(this.validateTableData2()){
              return;
            }
            addFinished(this.form).then(response => {
              this.$modal.msgSuccess("操作成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },
    /** 删除按钮操作 */
    handleDelete1(row) {
      if(row.id != null){
        var arr = [row.id]
      }
      const ids = arr || this.ids;
      this.$modal.confirm('是否确认删除').then(function() {
        return delFinished(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
      }).catch(() => {});
    },
    /** 删除按钮操作 */
    handleDelete(row) {
      const ids = [this.currentDataId];
      this.$modal.confirm('是否确认').then(function () {
        return delFinished(ids);
      }).then(() => {
        this.getList();
        this.$modal.msgSuccess("删除成功");
        this.cancel();
      }).catch(() => { });
    },
    /** 导出按钮操作 */
    handleExport() {
      this.download('system/packing/finished/export', {
        ...this.queryParams
      }, `finished_${new Date().getTime()}.xlsx`)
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

      var time = year + '-' + this.addZero(month) + '-' + this.addZero(day) + ' ' + this.addZero(hour) + ':' + this.addZero(minute) + ':' + this.addZero(second);
      return time;
    },
    addZero(s) {
      return s < 10 ? ('0' + s) : s;
    },
    /** 导入按钮操作 */
    handleImport() {
      this.upload.title = "包材成品数据导入";
      this.upload.open = true;
    },
    /** 下载模板操作 */
    importTemplate() {
      this.download("/system/packing/finished/importTemplate", {
      }, `包材成品_${new Date().getTime()}.xlsx`)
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
