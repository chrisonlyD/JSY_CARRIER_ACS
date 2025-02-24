<template>
  <div class="app-container">
    <el-row>
      <el-row :gutter="20">
        <el-col :span="24" align="center">
          <el-button type="primary" icon="el-icon-printer" size="medium" style="font-size: 16px;"  @click="selectTemplate" >选择模板</el-button>
<!--          <el-button  type="primary" icon="el-icon-printer" size="medium" style="font-size: 16px;" @click="submitForm">保存标签</el-button>-->
          <el-button  type="primary" icon="el-icon-printer" size="medium" style="font-size: 16px;" @click="btnClickPrint" >打印标签</el-button>
        </el-col>
      </el-row>
      <el-divider style="margin: 0px;"></el-divider>
      <el-form ref="form" :model="form" :rules="rules" label-width="80px">
        <el-row :gutter="20">
        <el-col :span="5" :offset="6">
          <el-form-item label="到货库位库存" prop="labelTitle"  label-width="200px"   >
            <!-- <el-input v-model="form.dHNum" placeholder="到货库位库存"  style="width:150px;" disabled/> -->
           <font style="font-size: 30px;">{{ form.dHNum }}个</font>
          </el-form-item>
        </el-col>
        <el-col :span="13" >
          <el-form-item label="合格库位库存" prop="labelTitle"  label-width="130px" >
            <!-- <el-input v-model="form.hGNum" placeholder="合格库位库存"  style="width:150px" disabled/> -->
            <font style="font-size: 30px;">{{ form.hGNum }}个</font>
          </el-form-item>
        </el-col>
      </el-row>
      <el-divider style="margin: 0px;"></el-divider>
      <el-row :gutter="20">
        <el-col :span="8" :offset="5">
          <el-form-item label="模板名称" prop="labelTitle" >
            <el-input v-model="form.labelTitle" placeholder="模板名称"  style="width:350px" disabled/>
          </el-form-item>
        </el-col>
        <el-col :span="8" >
          <el-form-item label="批次编号" prop="lotNo" >
            <el-input v-model="form.lotNo" type="text" placeholder="批次编号" style="width:350px"  disabled/>
          </el-form-item>
        </el-col>
      </el-row>

        <el-row :gutter="20">
          <el-col :span="8" :offset="5">
            <el-form-item label="物料编码" prop="materialCode" >
              <el-input v-model="form.materialCode" type="text"  placeholder="物料编码"  style="width:350px" />
            </el-form-item>
          </el-col>
          <el-col :span="8" >
            <el-form-item label="物料名称" prop="materialName" >
              <el-input v-model="form.materialName" type="text" placeholder="物料名称"  style="width:350px" />
            </el-form-item>
          </el-col>
        </el-row>

        <el-row :gutter="20">
          <el-col :span="8" :offset="5">
            <el-form-item label="计数单位" prop="materialUnit" >
              <el-input v-model="form.materialUnit" type="text" placeholder="计数单位" style="width:350px"  />
            </el-form-item>
          </el-col>
          <el-col :span="8" >
            <el-form-item label="初始数量" prop="materialNum" >
              <el-input v-model="form.materialNum" type="text" placeholder="初始数量" style="width:350px" maxlength="10"
                        oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''"  required/>
            </el-form-item>
          </el-col>
        </el-row>
        <el-row :gutter="20">
          <el-col :span="8" :offset="5">
            <el-form-item label="生产日期" prop="dateOfProduction" >
              <el-date-picker clearable disabled
                              style="width: 350px"
                              v-model="form.dateOfProduction"
                              type="date"
                              value-format="yyyy-MM-dd"
                              placeholder="请选择生产日期">
              </el-date-picker>
            </el-form-item>
          </el-col>
          <el-col :span="8" >
            <el-form-item label="打印张数" prop="printNum" >
              <el-input v-model="form.printNum" type="text" placeholder="打印张数" style="width:350px" maxlength="10"
                        oninput="value=value.replace(/[^\d^\.]+/g, '').replace(/^0+(\d)/, '$1').replace(/^\./, '0.').match(/^\d*(\.?\d{0,2})/g)[0] || ''"  required/>
            </el-form-item>
          </el-col>
        </el-row>
      </el-form>
      <!--质检单查询显示页面 -->
      <el-divider style="margin: 0px;"></el-divider>
      <el-form :model="qualitInspection" ref="queryForm" size="small" :inline="true" v-show="showSearch" label-width="68px">
      <el-form-item label="到货单NO" prop="arrivalCode">
        <el-input
        style="width: 150px"
          v-model="qualitInspection.arrivalCode"
          placeholder="请输入到货单NO"
          clearable
          @keyup.enter.native="handleQuery2"
        />
      </el-form-item>
      <el-form-item>
        <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQuery2">搜索</el-button>
        <el-button icon="el-icon-refresh" size="mini" @click="resetQuery">重置</el-button>
      </el-form-item>
      <!-- <el-divider style="margin: 0px;"></el-divider> -->
      <el-table :data="inspectionList" >
      <!-- <el-table-column type="selection" width="55" align="center" /> -->
      <el-table-column label="序号" align="center" type="index" />
      <el-table-column label="到货单NO" align="center" prop="arrivalCode" >
      </el-table-column>
      <el-table-column label="物料NO" align="center" prop="materialCode" />
      <el-table-column label="物料名称" align="center" prop="materialName" />
      <el-table-column label="应到总数" align="center" prop="receivableNum" />
      <el-table-column label="实收数量" align="center" prop="arrivalNum" />
      <!-- <el-table-column label="不合格品数" align="center" prop="ngTotal" /> -->
      <el-table-column label="制单人" align="center" prop="createBy" />
      <el-table-column label="创建时间" align="center" prop="createTime" >
        <template slot-scope="scope">
          <span>{{ parseTime(scope.row.createTime, '{y}-{m}-{d} {h}:{i}:{s}') }}</span>
        </template>
      </el-table-column>
    </el-table>
    <pagination
      v-show="inspectionTotal>0"
      :total="inspectionTotal"
      :page.sync="qualitInspection.pageNum"
      :limit.sync="qualitInspection.pageSize"
      @pagination="getList2"
    />
    </el-form>
    </el-row>

    <!-- 选择模板弹出框 -->
    <el-dialog center :title="title" :visible.sync="open" width="60%" append-to-body align="center"
               :close-on-click-modal="false" @close="cancelTemplate" @submit.native.prevent>

      <el-form :model="queryParamsTemplate" size="small" :inline="true" v-show="showSearch">
        <el-form-item>
          <el-button type="primary" @click="submitFormTemplate" size="mini" icon="el-icon-circle-check"
                     :disabled="single">确 定 </el-button>
          <el-button type="primary" @click="chooseProduct()" size="mini" icon="el-icon-circle-plus-outline"
          >新增</el-button>
        </el-form-item>
        <el-form-item label="模板名称:" prop="labelTitle">
          <el-input v-model="queryParamsTemplate.labelTitle" placeholder="模板名称" clearable
                    @keyup.enter.native="handleQueryTemplate" />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" size="mini" @click="handleQueryTemplate">查询</el-button>
          <el-button icon="el-icon-refresh" size="mini" @click="resetQueryTemplate">重置</el-button>
        </el-form-item>

      </el-form>
      <el-table v-loading="loading" :data="templateList" @selection-change="handTemplate" >
        <el-table-column type="selection" width="55" align="center"  fixed="left"/>
        <el-table-column label="序号" align="center" type="index" />
        <el-table-column label="标签模板名称" align="center" prop="labelTitle" min-width="200px"/>
        <el-table-column label="物料NO" align="center" prop="materialCode" min-width="150px"/>
        <el-table-column label="物料名称" align="center" prop="tbMaterials.materialName" min-width="200px"/>
        <el-table-column label="规格型号" align="center" prop="tbMaterials.materialSpecification" min-width="150px"/>
        <el-table-column label="初始数量" align="center" prop="materialNum" min-width="80px"/>
        <el-table-column label="单位" align="center" prop="materialUnit" min-width="60px"/>


      </el-table>
      <pagination
        v-show="total>0"
        :total="total"
        :page.sync="queryParamsTemplate.pageNum"
        :limit.sync="queryParamsTemplate.pageSize"
        @pagination="handleSelectionTemplate"
      />
      <!-- style="display:none" -->
    </el-dialog>

    <div id="allPageDivId" >


    <span id="qrCodeImgId" ref="qrCodeImg" style="float:left"></span>

  </div>

  </div>
</template>

<script>
import $ from 'jquery'

import { listHistory, getHistory, delHistory, addHistory, updateHistory ,getLabelHistoryLotNo,sumHgAndDh} from "@/api/system/logistics/warehousing/labelHistory";
import { listInspection2,getInspection,getInspectionDetailList} from "@/api/system/logistics/warehousing/inspection";
import { getlotNo, SelectionChangeFinished } from '@/api/system/vehicleCommonTube/history'
import { listTemplate, getTemplate, delTemplate, addTemplate, updateTemplate } from "@/api/system/logistics/warehousing/template";
import { getLodop } from '@/api/system/LodopFuncs'
import QRCode from 'qrcodejs2'
export default {
  name: "LabelPrinting",
  data() {
    return {
      dis:false,
      returnDate:[],
      multipleSelection:[],
      // 标签模板表格数据
      templateList: [],
      loadingTable:true,
      // 遮罩层
      loading: true,
      // 选中数组
      ids: [],
      // 非单个禁用
      single: true,
      // 非多个禁用
      multiple: true,
      // 品质检验表格数据
      inspectionList: [],
      // 显示搜索条件
      showSearch: true,
      // 总条数
      total: 0,
      inspectionTotal:0,
      // 标签库位绑定表格数据
      historyList: [],
      // 弹出层标题
      title: "",
      title1: "",
      // 是否显示弹出层
      open: false,
      // 查询参数
      queryParams: {
        pageNum: 1,
        pageSize: 10,
        labelTitle: null,
        lotNo: null,
      },
      //新增页面添加物料弹出库参数
      queryParamsTemplate: {
        pageNum: 1,
        pageSize: 10,
        labelTitle: null,
      },
      qualitInspection:{
        pageNum: 1,
        pageSize: 10,
        arrivalCode: null,
      },
      // 表单参数
      form: {},
      // 表单校验
      rules: {
        materialCode: [
          { required: true, message: "物料NO不能为空", trigger: "blur" }
        ],
        dateOfProduction: [
          { required: true, message: "物料NO不能为空", trigger: "blur" }
        ],
        materialUnit: [
          { required: true, message: "单位不能为空", trigger: "blur" }
        ],
        materialNum: [
          { required: true, message: "数量不能为空", trigger: "blur" }
        ],
        lotNo: [
          { required: true, message: "批次号不能为空", trigger: "blur" }
        ],
        printNum: [
          { required: true, message: "打印数量不能为空", trigger: "blur" }
        ],
      }
    };
  },

  created() {
    this.getList();
    this.getList2();
    this.getlotNo();
    this.form.dateOfProduction = this.getNowTime();

  },
  beforeUpdate(){
    this.choose();
    this.form.dateOfProduction = this.getNowTime();
  },
  mounted(){
    this.choose1();
    this.form.dateOfProduction = this.getNowTime();
  },

  methods: {

    //查询当日的质检单
    getList2(){
      listInspection2(this.qualitInspection).then(response => {
        this.inspectionList = response.rows;
        this.inspectionTotal = response.total;
        this.loading = false;
      });
    },
        /** 搜索按钮操作 */
        handleQuery2() {
      this.qualitInspection.pageNum = 1;
      this.getList2();
    },

    //自动生产批次号
    getlotNo(){
      getLabelHistoryLotNo().then(response => {
        this.form.lotNo = response.data.lotNo;
        this.$forceUpdate();
      });
    },
    // 查询选择模板页面表格中的数据
    handleSelectionTemplate() {
      this.loading = true;
      listTemplate(this.queryParamsTemplate).then(response => {
        this.templateList = response.rows;
        this.total = response.total;
        this.loading = false;

      });
    },
    //选择模板页面 重置按钮
    resetQueryTemplate() {
      this.queryParamsTemplate.labelTitle = "";
      this.handleSelectionTemplate();
    },
    //选择模板页面 查询按钮
    handleQueryTemplate() {
      this.queryParamsTemplate.pageNum = 1;
      this.handleSelectionTemplate();
    },
    //点击选择模板
    selectTemplate() {
      this.$set(this.form, "labelTitle", null);
      this.$set(this.form, "materialCode", null);
      this.$set(this.form, "materialUnit",null);
      this.$set(this.form, "materialName", null);
      this.$set(this.form, "materialNum", null);
      this.open = true;
      this.title = "选择模板";
      this.handleSelectionTemplate();
    },
    //关闭添加模板弹框
    cancelTemplate() {
      this.open = false;
      this.queryParamsTemplate.labelTitle = "";
      this.queryParamsTemplate.pageNum = 1;
    },
    //选择模板弹出框表格数据多选框状态改变
    handTemplate(selection) {
      this.multipleSelection = selection;
      this.single = selection.length !== 1
    },
    // 选择模板弹出框选择确定按钮
    submitFormTemplate() {
      if (this.multipleSelection!=null){
        this.$set(this.form, "labelTitle", this.multipleSelection[0].labelTitle);
        this.$set(this.form, "materialCode", this.multipleSelection[0].materialCode);
        this.$set(this.form, "materialUnit", this.multipleSelection[0].materialUnit);
        this.$set(this.form, "materialName", this.multipleSelection[0].tbMaterials.materialName);
        this.$set(this.form, "materialNum", this.multipleSelection[0].materialNum);
        sumHgAndDh(this.multipleSelection[0].materialCode).then(response => {
          this.$set(this.form, "dHNum", Number(response.data.dhnum));
          this.$set(this.form, "hGNum", Number(response.data.hgnum));
          this.$modal.msgSuccess("选择模板成功");
           this.multipleSelection = [];
           this.open = false;

      });

      }else {
        this.$modal.msgError("请选择模板！");
      }
    },

    /** 查询标签库位绑定列表 */
    getList() {
      this.loading = true;
      listHistory(this.queryParams).then(response => {
        this.historyList = response.rows;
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
        labelTitle: null,
        materialCode: null,
        materialUnit: null,
        materialNum: null,
        stockLocation: null,
        inTime: null,
        lotNo: null,
        printNum: null,
        status: "0",
        createBy: null,
        createTime: null,
        updateBy: null,
        updateTime: null,
        remark: null,
        delFlag: null,
        versionFlag: null,
        companyId: null,
        dHNum:null,
        hGNum:null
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
      this.handleQuery2();
    },
    // 多选框选中数据
    handleSelectionChange(selection) {
      this.ids = selection.map(item => item.id)
      this.single = selection.length!==1
      this.multiple = !selection.length
    },
    /** 新增按钮操作 */
    handleAdd() {
      this.reset();
      this.open = true;
      this.title = "添加标签库位绑定";
    },
    /** 修改按钮操作 */
    handleUpdate(row) {
      this.reset();
      const id = row.id || this.ids
      getHistory(id).then(response => {
        this.form = response.data;
        this.open = true;
        this.title = "修改标签库位绑定";
      });
    },
    /** 修改按钮操作 */
    handleUpdate1(row) {
      this.reset();
      this.dis = true;
      this.open = true;
      let code = row.inspectionCode;
      const id = row.id || this.ids
      this.currentDataId = id;
      getInspection(id).then(response => {
        this.form = response.data;
        this.title = "查看品质检验物料信息详情";
        this.form.customerCode = response.data.tbCustomer.customerCode + '(' + response.data.tbCustomer.customerName + ')';
        this.form.defaultStorageLocation = "品质检验库";
        getInspectionDetailList(code).then(response => {
          this.form.saleList = response.data;
          this.loadingTable = false;
          this.$forceUpdate();
          this.open = true;
          this.title1 = "查看品质检验物料信息详情";
          this.loadingTable = false;
        })
      });
    },
    /** 提交按钮 */
    submitForm() {
      this.$refs["form"].validate(valid => {
        if (valid) {
          if (this.form.id != null) {
            updateHistory(this.form).then(response => {
              this.$modal.msgSuccess("修改成功");
              this.open = false;
              this.getList();
            });
          } else {
            addHistory(this.form).then(response => {
              this.$modal.msgSuccess("新增成功");
              this.open = false;
              this.getList();
            });
          }
        }
      });
    },


    //批量打印
    btnClickPrintBatch(num){
      const LODOP = getLodop();
      if (LODOP) {
        //打印初始化，
        LODOP.PRINT_INIT("");
        // LODOP.SET_PRINTER_INDEX(-1);
        //预览比例，工具栏，直接打印，宽度，高度
        LODOP.SET_PRINT_PAGESIZE(1, 1000, 700, "");                //纸张类型（方向、宽、高、名称）
        // LODOP.SET_PRINT_MODE("POS_BASEON_PAPER", true);                 //从纸张边开始计算
        // LODOP.SET_SHOW_MODE("NP_NO_RESULT", true);                      //兼容谷歌浏览器
        LODOP.SET_PREVIEW_WINDOW(1, 0, 0, 900, 700, "标签打印");        //设置预览窗口（预览比例，工具栏，直接打印，宽度，高度）

        for (var i=0; i<num; i++) {
          LODOP.NEWPAGEA();
          new QRCode(document.getElementById("qrCodeImgId"), {
            text:"1&"+this.returnDate[i].materialCode+"&"+this.returnDate[i].materialName+"&"+this.returnDate[i].materialNum+"&"+this.returnDate[i].materialUnit + "&"+this.returnDate[i].lotNo, // 需要转换为二维码的内容
            width: 110,
            height: 110,
            render: "canvas",
            colorDark: '#000000',
            colorLight: '#ffffff',
            correctLevel: QRCode.CorrectLevel.H
          });
          $("canvas").attr("id", "erw");
          var canvas = document.getElementById('erw');
          var context = canvas.getContext('2d');
          var image = new Image();
          var strDataURI = canvas.toDataURL("image/png");
          $("#qrCodeImgId").empty();
          // var table = "<table class=\"header\" cellspacing=\"0\" cellpadding=\"2\" border=\"0\" style=\"width:100%;text-align:left;font-family:'宋体';font-weight: bold\">";
          // // table += "<tr><td></td><td></td><td style=\"text-align:center;font-size:12pt;\" rowspan=\"4\"><img src='" + strDataURI + "' style='width:110px;height:110px;'/></td></tr>";
          // // table += "<tr><td style=\"text-align:center;font-size:12pt;\"><img src='" + strDataURI + "' style='width:110px;height:110px;'/></td>";
          // // table += "<tr><td style=\"text-align:center;font-size:12pt;\">" + i + "<table>";
          // table += "<tr><td colspan='3\' style=\"text-align:center;\">产品标识</td></tr>";
          // table += "<tr><td style=\"width:150px\">物料编码:</td><td style=\"width:150px\">"+this.form.materialCode+"</td><td style=\"width:150px\" rowspan=\"5\"></td><td style=\"text-align:center;font-size:12pt;\" rowspan=\"4\"><img src='" + strDataURI + "' style='width:110px;height:110px;'/></td></tr>";
          // table += "<tr><td>物料名称:</td><td>"+this.form.materialName+"</td></tr>";
          // table += "<tr><td>生产日期:</td><td>"+this.form.dateOfProduction+"</td></tr>";
          // table += "<tr><td>批次号:</td><td>"+this.returnDate[i].lotNo+"</td></tr>";
          // table += "<tr><td>包装数量:</td><td>"+this.form.materialNum+this.form.materialUnit+"</td></tr>";
          // table += "</table>";

          var table = "";
          table += "<table id='printTable' width='370px' height='270px' style='border-collapse:collapse;font-size: 25px;' >";
          table += "<thead><tr height='35px'><th align='center' valign='middle' colspan='2' style='border:1px solid black;' >产品标识</th></tr></thead>";
          table += "<tbody >";
          table += "<tr align='center' height='25px' valign='middle'>";
          table += "<td align='left' style='text-align: center;border:1px solid black;font-size: 15px;width:auto;' colspan='2'>物料名称: "+this.form.materialName+"</td>";
          table += "</tr>";
          table += "<tr align='center' valign='middle'>";
          table += "<td  width='150px' height='125px' align='center' style='border:1px solid black;font-size: 15px;padding-left: 10px;' rowspan='4'><img src='" + strDataURI + "' style='width:110px;height:110px;'/></td>";
          table += "<td  height='25px' align='left' style='padding-left:10px;border:1px solid black;font-size: 15px;' >物料NO: "+this.form.materialCode+"</td>";
          table += "</tr>";
          table += "<tr align='center'  height='25px' valign='middle'>";
          table += "<td align='left' style='padding-left:10px;border:1px solid black;font-size: 15px;width:auto;'>初始数量: "+this.form.materialNum+" EA</td>";
          table += "</tr>";
          table += "<tr align='center'  height='25px' valign='middle'>";
          table += "<td align='left' style='padding-left:10px;border:1px solid black;font-size: 15px;width:auto;'>生产日期："+this.form.dateOfProduction+"</td>";
          table += "</tr>";
          table += "<tr align='center' height='25px' valign='middle'>";
          table += "<td align='left' style='padding-left:10px;border:1px solid black;font-size: 15px;width:auto;'>批次："+this.returnDate[i].lotNo+"<br></td>";
          table += "</tr>";
          table += "</tbody>";
          table += "</table>";
          var strCenterStyle="<style>table {font-family: Arial}</style>"
          // LODOP.SET_PRINT_MODE("Auto-Width",true);
          // LODOP.SET_PRINT_MODE("Auto-Width",true);
          // LODOP.SET_PRINT_MODE("PRINT_PAGE_PERCENT","Full-Width");
		      LODOP.SET_PRINT_MODE("PRINT_PAGE_PERCENT","Width:99%;Height:97%");
          LODOP.SET_PRINT_STYLE("FontSize",12);
          LODOP.ADD_PRINT_HTM(0, 0,"100%","100%", strCenterStyle + table);
          // LODOP.SET_PRINT_STYLEA(0,"Horient",2);//设置对象在纸张范围内水平居中
          LODOP.SET_PRINT_STYLEA(0,"Vorient",2);//设置对象在纸张范围内垂直居中
        }
        LODOP.PREVIEW();
      }
    },
    //打印按钮
    btnClickPrint(){
      this.$refs["form"].validate(valid => {
          if (valid) {
            addHistory(this.form).then(response => {
              this.$modal.msgSuccess("生成二维码成功");
              this.returnDate = response.data;
              this.getlotNo();
              this.btnClickPrintBatch(this.form.printNum);
            });
            // //按照打印数量进行打印
            // for (let i = 0; i <this.form.printNum; i++) {
            //   this.creatQrCode();
            //   setTimeout(this.btnClickPrint2, 50);
            //   this.getlotNo();
            // }
            //单独打印
            // this.creatQrCode()
            // setTimeout(this.btnClickPrint2, 50);

          }
      });
    },

    async creatQrCode() {

      let aaa=this.form.materialName
      var qrcode = new QRCode(this.$refs.qrCodeImg, {
        text:"1&"+this.form.materialCode+"&"+this.form.materialName+"&"+this.form.materialNum+"&"+this.form.materialUnit + "&"+this.form.lotNo, // 需要转换为二维码的内容
        width: 100,
        height: 100,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
      })
      return Promise.resolve()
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

      // var time =  year + '-' + this.addZero(month) + '-' + this.addZero(day) + ' ' + this.addZero(hour) + ':' + this.addZero(minute) + ':' + this.addZero(second);
      var time =  year + '-' + this.addZero(month) + '-' + this.addZero(day);
      return time;
    },
    addZero(s) {
      return s < 10 ? ('0' + s) : s;
    },

       /**跳转页面 */
       chooseProduct() {
       this.$router.push({
        path: '\labelTemplate',


      })
      },


       /**跳转缓存数据 */
       choose() {
        sessionStorage.setItem('form',JSON.stringify(this.form));
      },


   choose1() {
    if(sessionStorage.getItem("form")){
      this.form = JSON.parse(sessionStorage.getItem("form"))
      let a =this.form

}
    }
      },

};
</script>
